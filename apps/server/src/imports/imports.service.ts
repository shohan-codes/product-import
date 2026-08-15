import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { parse as parseCsv } from 'csv-parse/sync';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { MAX_CSV_BYTES } from '../app.constants.js';
import {
    DatabaseService,
    FailedRecordRetryStatus,
    ImportJob,
    ImportJobStatus,
} from '../database/database.js';
import {
    ColumnMappings,
    FailedRecordListResponse,
    ImportHistoryQuery,
    ImportHistoryResponse,
    ImportJobResponse,
    ImportPreviewResponse,
    PreviewImportRequest,
    StartImportRequest,
} from './imports.dto.js';
import { ImportEvents } from './imports.events.js';
import { PRODUCT_FIELDS, assertMappings, mapRow, suggestMappings, validateProduct } from './imports.logic.js';

@Injectable()
export class ImportsService {
    private readonly storageDir = resolve(process.env.IMPORT_STORAGE_DIR ?? '.data/imports');

    constructor(private readonly db: DatabaseService, readonly events: ImportEvents) { }

    preview(request: PreviewImportRequest): ImportPreviewResponse {
        // preview is intentionally in-memory under the 10 MB hard cap; switch to persisted multipart uploads before raising that ceiling.
        this.assertCsv(request.fileName, request.csv);
        const rows = this.parseRows(request.csv);
        const headers = rows[0]?.map((header) => header.trim()) ?? [];
        this.assertHeaders(headers);
        const dataRows = rows.slice(1);
        const samples = Object.fromEntries(
            headers.map((header, index) => [header, dataRows.find((row) => row[index]?.trim())?.[index]?.trim() ?? ''])
        );
        const suggestedMappings = suggestMappings(headers);

        if (!request.mappings || !PRODUCT_FIELDS.some((field) => request.mappings?.[field])) {
            return {
                columns: headers,
                samples,
                suggestedMappings,
                rows: [],
                totalRecords: dataRows.length,
                validRecords: 0,
                invalidRecords: 0,
                mappedFields: []
            };
        }

        assertMappings(headers, request.mappings);
        const seenSkus = new Set<string>();
        let validRecords = 0;
        let invalidRecords = 0;
        const previewRows = dataRows.map((cells, idx) => {
            const mapped = mapRow(headers, cells, request.mappings!);
            const result = validateProduct(mapped, seenSkus);
            result.errors.length ? invalidRecords++ : validRecords++;
            return {
                rowNumber: idx + 2,
                data: mapped,
                valid: result.errors.length === 0,
                errors: result.errors
            };
        }).slice(0, 20);

        return {
            columns: headers,
            samples,
            suggestedMappings,
            rows: previewRows,
            totalRecords: dataRows.length,
            validRecords,
            invalidRecords,
            mappedFields: PRODUCT_FIELDS.filter((field) => Boolean(request.mappings?.[field])),
        };
    }

    async start(request: StartImportRequest): Promise<ImportJobResponse> {
        this.assertCsv(request.fileName, request.csv);

        const rows = this.parseRows(request.csv);
        const headers = rows[0]?.map((header) => header.trim()) ?? [];
        this.assertHeaders(headers);
        assertMappings(headers, request.mappings);
        const totalRecords = rows.length - 1;
        if (totalRecords < 1) throw new BadRequestException('CSV file has no product records');

        const id = randomUUID();
        const filePath = resolve(this.storageDir, `${id}.csv`);
        await mkdir(dirname(filePath), { recursive: true });
        await writeFile(filePath, request.csv, { encoding: 'utf8', flag: 'wx' });

        try {
            const job = await this.db
                .insertInto('ImportJob')
                .values({
                    id,
                    workspaceId: null,
                    userId: null,
                    originalFileName: request.fileName,
                    storedFileLocation: filePath,
                    status: ImportJobStatus.QUEUED,
                    totalRecords,
                    columnMappings: { ...request.mappings },
                    updatedAt: new Date(),
                    generalFailureMessage: null,
                    lockOwner: null,
                    leaseUntil: null,
                    startedAt: null,
                    completedAt: null,
                })
                .returningAll()
                .executeTakeFirstOrThrow();
            const response = this.toJob(job);
            this.events.emit(id, 'import.queued', response);
            return response;
        } catch (error) {
            await unlink(filePath).catch(() => undefined);
            throw error;
        }
    }

    async get(id: string) {
        const row = await this.db
            .selectFrom('ImportJob')
            .selectAll()
            .where('id', '=', id)
            .executeTakeFirst();
        if (!row) throw new NotFoundException('Import job was not found');
        return this.toJob(row);
    }

    async history(query: ImportHistoryQuery): Promise<ImportHistoryResponse> {
        const base = this.db.selectFrom('ImportJob');
        const [items, count] = await Promise.all([
            base
                .selectAll()
                .orderBy('createdAt', 'desc')
                .offset((query.page - 1) * query.pageSize)
                .limit(query.pageSize)
                .execute(),
            base.select((eb) => eb.fn.countAll().as('count')).executeTakeFirstOrThrow(),
        ]);
        const total = Number(count.count);
        return {
            items: items.map((item) => this.toJob(item)),
            page: query.page,
            pageSize: query.pageSize,
            total,
            totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
        };
    }

    async failures(id: string, query: ImportHistoryQuery): Promise<FailedRecordListResponse> {
        await this.get(id);
        const base = this.db.selectFrom('FailedRecord').where('importJobId', '=', id);
        const [items, count] = await Promise.all([
            base.selectAll().orderBy('csvRowNumber', 'asc').offset((query.page - 1) * query.pageSize).limit(query.pageSize).execute(),
            base.select((eb) => eb.fn.countAll().as('count')).executeTakeFirstOrThrow(),
        ]);
        const total = Number(count.count);
        return {
            items: items.map((item) => ({
                id: item.id,
                csvRowNumber: item.csvRowNumber,
                originalRowData: item.originalRowData as Record<string, string>,
                mappedProductData: item.mappedProductData as Record<string, string | null>,
                errorCode: item.errorCode,
                errorMessage: item.errorMessage,
                retryStatus: item.retryStatus,
                retryCount: item.retryCount,
                createdAt: item.createdAt.toISOString(),
                lastRetryAt: item.lastRetryAt?.toISOString() ?? null,
            })),
            page: query.page,
            pageSize: query.pageSize,
            total,
            totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
        };
    }

    async retryOne(jobId: string, failedRecordId: string) {
        await this.get(jobId);
        const record = await this.db
            .selectFrom('FailedRecord')
            .select(['id', 'retryStatus'])
            .where('id', '=', failedRecordId)
            .where('importJobId', '=', jobId)
            .executeTakeFirst();
        if (!record) throw new NotFoundException('Failed record was not found');
        if (record.retryStatus === FailedRecordRetryStatus.SUCCEEDED) throw new BadRequestException('This record already succeeded');
        if (record.retryStatus === FailedRecordRetryStatus.QUEUED || record.retryStatus === FailedRecordRetryStatus.PROCESSING) return this.get(jobId);

        await this.db
            .updateTable('FailedRecord')
            .set({ retryStatus: FailedRecordRetryStatus.QUEUED, updatedAt: new Date() })
            .where('id', '=', record.id)
            .execute();
        return this.get(jobId);
    }

    async retryAll(jobId: string) {
        await this.get(jobId);
        await this.db
            .updateTable('FailedRecord')
            .set({ retryStatus: FailedRecordRetryStatus.QUEUED, updatedAt: new Date() })
            .where('importJobId', '=', jobId)
            .where('retryStatus', 'in', [FailedRecordRetryStatus.NOT_RETRIED, FailedRecordRetryStatus.FAILED])
            .execute();
        return this.get(jobId);
    }

    async failedCsv(jobId: string) {
        await this.get(jobId);
        const records = await this.db
            .selectFrom('FailedRecord')
            .selectAll()
            .where('importJobId', '=', jobId)
            .where('retryStatus', '!=', FailedRecordRetryStatus.SUCCEEDED)
            .orderBy('csvRowNumber', 'asc')
            .execute();
        const header = ['csv_row_number', 'sku', 'product_name', 'error_code', 'error_message', 'retry_status', 'retry_count'];
        const lines = records.map((record) => {
            const mapped = record.mappedProductData as Record<string, string | null>;
            return [record.csvRowNumber, mapped.sku ?? '', mapped.productName ?? '', record.errorCode, record.errorMessage, record.retryStatus, record.retryCount].map(csvCell).join(',');
        });
        return [header.join(','), ...lines].join('\n');
    }


    toJob(job: ImportJob): ImportJobResponse {
        return {
            id: job.id,
            fileName: job.originalFileName,
            status: job.status,
            totalRecords: job.totalRecords,
            processedRecords: job.processedRecords,
            successfulRecords: job.successfulRecords,
            failedRecords: job.failedRecords,
            remainingRecords: Math.max(0, job.totalRecords - job.processedRecords),
            progressPercentage: job.progressPercentage,
            columnMappings: job.columnMappings as ColumnMappings,
            createdAt: job.createdAt.toISOString(),
            startedAt: job.startedAt?.toISOString() ?? null,
            completedAt: job.completedAt?.toISOString() ?? null,
            updatedAt: job.updatedAt.toISOString(),
            generalFailureMessage: job.generalFailureMessage,
            startedBy: job.userId,
        };
    }

    private assertCsv(fileName: string, csv: string) {
        if (!fileName.toLowerCase().endsWith('.csv')) throw new BadRequestException('Only CSV files are supported');
        if (!csv.trim()) throw new BadRequestException('CSV file is empty');
        if (csv.includes('\0')) throw new BadRequestException('CSV contains invalid null bytes');
        if (Buffer.byteLength(csv, 'utf8') > MAX_CSV_BYTES) throw new BadRequestException('CSV file must be 10 MB or smaller');
    }


    private parseRows(csv: string): string[][] {
        try {
            return parseCsv(csv, { bom: true, skip_empty_lines: true, skip_records_with_empty_values: true });
        } catch {
            throw new BadRequestException('CSV file is invalid');
        }
    }

    private assertHeaders(headers: string[]) {
        if (!headers.length || headers.every((header) => !header)) throw new BadRequestException('CSV headers are missing');
        if (headers.some((header) => !header)) throw new BadRequestException('CSV contains an empty header');
        if (new Set(headers).size !== headers.length) throw new BadRequestException('CSV headers must be unique');
    }
}

function csvCell(value: unknown) {
    const text = String(value ?? '');
    const safe = /^[=+@-]/.test(text) ? `'${text}` : text;
    return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
