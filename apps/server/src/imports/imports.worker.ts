import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { sql } from 'kysely';
import { createReadStream } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { parse as parseCsv } from 'csv-parse';
import {
    DatabaseService,
    FailedRecordRetryStatus,
    ImportJob,
    ImportJobStatus,
} from '../database/database.js';
import { ColumnMappings } from './imports.dto.js';
import { mapRow, MappedRow, rowObject, validateProduct } from './imports.logic.js';
import { ImportsService } from './imports.service.js';

const LEASE_MS = 30_000;
const EVENT_BATCH_SIZE = 25;

@Injectable()
export class ImportsWorker implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(ImportsWorker.name);
    private readonly workerId = randomUUID();
    private timer?: NodeJS.Timeout;
    private running = false;

    constructor(private readonly db: DatabaseService, private readonly imports: ImportsService) {}

    onModuleInit() {
        this.timer = setInterval(() => void this.tick(), 500);
        void this.tick();
    }

    onModuleDestroy() {
        if (this.timer) clearInterval(this.timer);
    }

    private async tick() {
        if (this.running) return;
        this.running = true;
        try {
            const job = await this.claimJob();
            if (job) await this.processJob(job);
            await this.processQueuedRetries(20);
        } catch (error) {
            this.logger.error(error instanceof Error ? error.message : String(error));
        } finally {
            this.running = false;
        }
    }

    private async claimJob(): Promise<ImportJob | null> {
        const now = new Date();
        const candidate = await this.db
            .selectFrom('ImportJob')
            .selectAll()
            .where((eb) => eb.or([
                eb('status', '=', ImportJobStatus.QUEUED),
                eb.and([
                    eb('status', '=', ImportJobStatus.PROCESSING),
                    eb('leaseUntil', '<', now),
                ]),
            ]))
            .orderBy('createdAt', 'asc')
            .executeTakeFirst();
        if (!candidate) return null;

        return await this.db
            .updateTable('ImportJob')
            .set({
                status: ImportJobStatus.PROCESSING,
                lockOwner: this.workerId,
                leaseUntil: new Date(Date.now() + LEASE_MS),
                startedAt: candidate.startedAt ?? now,
                updatedAt: now,
            })
            .where('id', '=', candidate.id)
            .where((eb) => eb.or([
                eb('status', '=', ImportJobStatus.QUEUED),
                eb.and([
                    eb('status', '=', ImportJobStatus.PROCESSING),
                    eb('leaseUntil', '<', now),
                ]),
            ]))
            .returningAll()
            .executeTakeFirst() ?? null;
    }

    private async processJob(job: ImportJob) {
        try {
            const mappings = job.columnMappings as ColumnMappings;
            let headers: string[] | null = null;
            let dataIndex = 0;
            let sinceEvent = 0;
            const seenSkus = new Set<string>();

            this.imports.events.emit(job.id, 'import.started', await this.imports.get(job.id));

            for await (const { rowNumber, cells } of readCsvRows(job.storedFileLocation)) {
                if (!headers) {
                    headers = cells.map((header) => header.trim());
                    continue;
                }

                const mapped = mapRow(headers, cells, mappings);
                if (dataIndex < job.processedRecords) {
                    const sku = mapped.sku?.trim();
                    if (sku) seenSkus.add(sku);
                    dataIndex += 1;
                    continue;
                }

                dataIndex += 1;
                const validation = validateProduct(mapped, seenSkus);
                const original = rowObject(headers, cells);
                if (validation.product) {
                    await this.createProduct(job, dataIndex, validation.product, mapped, original, rowNumber);
                } else {
                    await this.saveFailure(job, dataIndex, mapped, original, rowNumber, validation.code, validation.errors.join('; '));
                }

                sinceEvent += 1;
                if (sinceEvent >= EVENT_BATCH_SIZE) {
                    sinceEvent = 0;
                    await this.renewLease(job.id);
                    this.imports.events.emit(job.id, 'import.progress', await this.imports.get(job.id));
                }
            }

            const current = await this.db.selectFrom('ImportJob').selectAll().where('id', '=', job.id).executeTakeFirstOrThrow();
            const status = current.failedRecords > 0 ? ImportJobStatus.COMPLETED_WITH_FAILURES : ImportJobStatus.COMPLETED;
            const completed = await this.db
                .updateTable('ImportJob')
                .set({
                    status,
                    progressPercentage: 100,
                    completedAt: new Date(),
                    lockOwner: null,
                    leaseUntil: null,
                    updatedAt: new Date(),
                })
                .where('id', '=', job.id)
                .returningAll()
                .executeTakeFirstOrThrow();
            this.imports.events.emit(job.id, 'import.completed', this.imports.toJob(completed));
        } catch (error) {
            this.logger.error(`Import ${job.id} failed: ${error instanceof Error ? error.message : String(error)}`);
            const failed = await this.db
                .updateTable('ImportJob')
                .set({
                    status: ImportJobStatus.FAILED,
                    completedAt: new Date(),
                    generalFailureMessage: 'Import processing failed',
                    lockOwner: null,
                    leaseUntil: null,
                    updatedAt: new Date(),
                })
                .where('id', '=', job.id)
                .returningAll()
                .executeTakeFirstOrThrow();
            this.imports.events.emit(job.id, 'import.failed', this.imports.toJob(failed));
        }
    }

    private async createProduct(
        job: ImportJob,
        processed: number,
        product: NonNullable<ReturnType<typeof validateProduct>['product']>,
        mapped: MappedRow,
        original: Record<string, string>,
        rowNumber: number,
    ) {
        try {
            // ponytail: one transaction per row favors crash-safe resume over bulk throughput; move to staging/COPY when imports exceed this app's 10 MB ceiling.
            await this.db.transaction().execute(async (trx) => {
                const now = new Date();
                await trx.insertInto('Product').values({ id: randomUUID(), workspaceId: null, ...product, updatedAt: now }).execute();
                await trx
                    .updateTable('ImportJob')
                    .set({
                        processedRecords: processed,
                        successfulRecords: sql<number>`"successfulRecords" + 1`,
                        progressPercentage: percentage(processed, job.totalRecords),
                        updatedAt: now,
                    })
                    .where('id', '=', job.id)
                    .execute();
            });
        } catch (error) {
            if (isUniqueConflict(error)) {
                await this.saveFailure(job, processed, mapped, original, rowNumber, 'DUPLICATE_SKU', 'SKU already exists');
                return;
            }
            await this.saveFailure(job, processed, mapped, original, rowNumber, 'DATABASE_ERROR', 'Product could not be saved');
        }
    }

    private async saveFailure(
        job: ImportJob,
        processed: number,
        mapped: MappedRow,
        original: Record<string, string>,
        rowNumber: number,
        errorCode: string,
        errorMessage: string,
    ) {
        await this.db.transaction().execute(async (trx) => {
            const now = new Date();
            await trx
                .insertInto('FailedRecord')
                .values({
                    id: randomUUID(),
                    importJobId: job.id,
                    csvRowNumber: rowNumber,
                    originalRowData: original,
                    mappedProductData: { ...mapped },
                    errorCode,
                    errorMessage,
                    updatedAt: now,
                    lastRetryAt: null,
                })
                .execute();
            await trx
                .updateTable('ImportJob')
                .set({
                    processedRecords: processed,
                    failedRecords: sql<number>`"failedRecords" + 1`,
                    progressPercentage: percentage(processed, job.totalRecords),
                    updatedAt: now,
                })
                .where('id', '=', job.id)
                .execute();
        });
        this.imports.events.emit(job.id, 'import.record_failed', { rowNumber, errorCode, errorMessage });
    }

    private async renewLease(jobId: string) {
        await this.db
            .updateTable('ImportJob')
            .set({ leaseUntil: new Date(Date.now() + LEASE_MS), updatedAt: new Date() })
            .where('id', '=', jobId)
            .where('lockOwner', '=', this.workerId)
            .where('status', '=', ImportJobStatus.PROCESSING)
            .execute();
    }

    private async processQueuedRetries(limit: number) {
        for (let index = 0; index < limit; index += 1) {
            const record = await this.db
                .selectFrom('FailedRecord')
                .selectAll()
                .where('FailedRecord.retryStatus', '=', FailedRecordRetryStatus.QUEUED)
                .orderBy('FailedRecord.updatedAt', 'asc')
                .executeTakeFirst();
            if (!record) return;

            const claimed = await this.db
                .updateTable('FailedRecord')
                .set({ retryStatus: FailedRecordRetryStatus.PROCESSING, updatedAt: new Date() })
                .where('id', '=', record.id)
                .where('retryStatus', '=', FailedRecordRetryStatus.QUEUED)
                .returning('id')
                .executeTakeFirst();
            if (!claimed) continue;

            const mapped = record.mappedProductData as MappedRow;
            const validation = validateProduct(mapped);
            if (!validation.product) {
                await this.retryFailed(record.id, validation.code, validation.errors.join('; '));
                continue;
            }

            try {
                await this.db.transaction().execute(async (trx) => {
                    const now = new Date();
                    await trx.insertInto('Product').values({ id: randomUUID(), workspaceId: null, ...validation.product!, updatedAt: now }).execute();
                    await trx
                        .updateTable('FailedRecord')
                        .set({
                            retryStatus: FailedRecordRetryStatus.SUCCEEDED,
                            retryCount: sql<number>`"retryCount" + 1`,
                            lastRetryAt: now,
                            updatedAt: now,
                        })
                        .where('id', '=', record.id)
                        .execute();
                    await trx
                        .updateTable('ImportJob')
                        .set({
                            successfulRecords: sql<number>`"successfulRecords" + 1`,
                            failedRecords: sql<number>`GREATEST("failedRecords" - 1, 0)`,
                            updatedAt: now,
                        })
                        .where('id', '=', record.importJobId)
                        .execute();
                });

                const current = await this.db.selectFrom('ImportJob').selectAll().where('id', '=', record.importJobId).executeTakeFirstOrThrow();
                if (current.status !== ImportJobStatus.FAILED && current.status !== ImportJobStatus.CANCELLED) {
                    await this.db
                        .updateTable('ImportJob')
                        .set({
                            status: current.failedRecords === 0 ? ImportJobStatus.COMPLETED : ImportJobStatus.COMPLETED_WITH_FAILURES,
                            updatedAt: new Date(),
                        })
                        .where('id', '=', current.id)
                        .execute();
                }
                const progress = await this.imports.get(record.importJobId);
                this.imports.events.emit(record.importJobId, 'import.progress', progress);
                if (progress.failedRecords === 0) this.imports.events.emit(record.importJobId, 'import.completed', progress);
            } catch (error) {
                const duplicate = isUniqueConflict(error);
                await this.retryFailed(record.id, duplicate ? 'DUPLICATE_SKU' : 'DATABASE_ERROR', duplicate ? 'SKU already exists' : 'Product could not be saved');
            }
        }
    }

    private async retryFailed(recordId: string, errorCode: string, errorMessage: string) {
        const record = await this.db
            .updateTable('FailedRecord')
            .set({
                retryStatus: FailedRecordRetryStatus.FAILED,
                retryCount: sql<number>`"retryCount" + 1`,
                lastRetryAt: new Date(),
                updatedAt: new Date(),
                errorCode,
                errorMessage,
            })
            .where('id', '=', recordId)
            .returningAll()
            .executeTakeFirstOrThrow();
        this.imports.events.emit(record.importJobId, 'import.record_failed', {
            rowNumber: record.csvRowNumber,
            errorCode,
            errorMessage,
        });
    }
}

async function* readCsvRows(filePath: string) {
    const parser = createReadStream(filePath).pipe(parseCsv({
        bom: true,
        info: true,
        skip_empty_lines: true,
        skip_records_with_empty_values: true,
    }));

    for await (const value of parser) {
        const { record, info } = value as { record: string[]; info: { records: number } };
        yield { rowNumber: info.records, cells: record };
    }
}

function percentage(processed: number, total: number) {
    return total === 0 ? 100 : Math.min(100, Math.floor((processed / total) * 100));
}

function isUniqueConflict(error: unknown) {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
