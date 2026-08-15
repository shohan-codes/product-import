import { Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kysely, PostgresDialect } from 'kysely';
import type { ColumnType, Generated, Selectable } from 'kysely';
import { Pool } from 'pg';

export enum ProductStatus {
    ACTIVE = 'ACTIVE',
    DRAFT = 'DRAFT',
    ARCHIVED = 'ARCHIVED',
}

export enum ImportType {
    PRODUCT_CSV = 'PRODUCT_CSV',
}

export enum ImportJobStatus {
    PENDING = 'PENDING',
    QUEUED = 'QUEUED',
    PROCESSING = 'PROCESSING',
    COMPLETED = 'COMPLETED',
    COMPLETED_WITH_FAILURES = 'COMPLETED_WITH_FAILURES',
    FAILED = 'FAILED',
    CANCELLED = 'CANCELLED',
}

export enum FailedRecordRetryStatus {
    NOT_RETRIED = 'NOT_RETRIED',
    QUEUED = 'QUEUED',
    PROCESSING = 'PROCESSING',
    FAILED = 'FAILED',
    SUCCEEDED = 'SUCCEEDED',
}

type JsonObject = Record<string, unknown>;
type JsonColumn<T extends JsonObject> = ColumnType<T, T, T>;

interface ProductTable {
    id: string;
    workspaceId: string | null;
    name: string;
    sku: string;
    description: string | null;
    price: string;
    stockQuantity: Generated<number>;
    category: string | null;
    brand: string | null;
    status: Generated<ProductStatus>;
    createdAt: Generated<Date>;
    updatedAt: Date;
}

interface ImportJobTable {
    id: string;
    workspaceId: string | null;
    userId: string | null;
    originalFileName: string;
    storedFileLocation: string;
    importType: Generated<ImportType>;
    status: Generated<ImportJobStatus>;
    totalRecords: Generated<number>;
    processedRecords: Generated<number>;
    successfulRecords: Generated<number>;
    failedRecords: Generated<number>;
    progressPercentage: Generated<number>;
    columnMappings: JsonColumn<Record<string, unknown>>;
    generalFailureMessage: string | null;
    lockOwner: string | null;
    leaseUntil: Date | null;
    createdAt: Generated<Date>;
    startedAt: Date | null;
    completedAt: Date | null;
    updatedAt: Date;
}

interface FailedRecordTable {
    id: string;
    importJobId: string;
    csvRowNumber: number;
    originalRowData: JsonColumn<Record<string, unknown>>;
    mappedProductData: JsonColumn<Record<string, unknown>>;
    errorCode: string;
    errorMessage: string;
    retryStatus: Generated<FailedRecordRetryStatus>;
    retryCount: Generated<number>;
    createdAt: Generated<Date>;
    updatedAt: Date;
    lastRetryAt: Date | null;
}

export interface Database {
    Product: ProductTable;
    ImportJob: ImportJobTable;
    FailedRecord: FailedRecordTable;
}

export type ImportJob = Selectable<ImportJobTable>;
export type FailedRecord = Selectable<FailedRecordTable>;

export function createDatabase(connectionString: string) {
    return new Kysely<Database>({
        dialect: new PostgresDialect({ pool: new Pool({ connectionString }) }),
    });
}

@Injectable()
export class DatabaseService extends Kysely<Database> implements OnModuleDestroy {
    constructor(config: ConfigService) {
        super({
            dialect: new PostgresDialect({
                pool: new Pool({ connectionString: config.getOrThrow<string>('DATABASE_URL') }),
            }),
        });
    }

    async onModuleDestroy() {
        await this.destroy();
    }
}

@Global()
@Module({ providers: [DatabaseService], exports: [DatabaseService] })
export class DatabaseModule {}
