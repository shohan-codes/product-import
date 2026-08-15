import { sql } from 'kysely';
import type { Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
    await db.schema.createType('ProductStatus').asEnum(['ACTIVE', 'DRAFT', 'ARCHIVED']).execute();
    await db.schema.createType('ImportType').asEnum(['PRODUCT_CSV']).execute();
    await db.schema.createType('ImportJobStatus').asEnum(['PENDING', 'QUEUED', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_FAILURES', 'FAILED', 'CANCELLED']).execute();
    await db.schema.createType('FailedRecordRetryStatus').asEnum(['NOT_RETRIED', 'QUEUED', 'PROCESSING', 'FAILED', 'SUCCEEDED']).execute();

    await db.schema
        .createTable('Product')
        .addColumn('id', 'text', (col) => col.primaryKey())
        .addColumn('workspaceId', 'text', (col) => col.notNull())
        .addColumn('name', 'text', (col) => col.notNull())
        .addColumn('sku', 'text', (col) => col.notNull())
        .addColumn('description', 'text')
        .addColumn('price', sql`decimal(12,2)`, (col) => col.notNull())
        .addColumn('stockQuantity', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('category', 'text')
        .addColumn('brand', 'text')
        .addColumn('status', sql`"ProductStatus"`, (col) => col.notNull().defaultTo('ACTIVE'))
        .addColumn('createdAt', 'timestamp(3)', (col) => col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`))
        .addColumn('updatedAt', 'timestamp(3)', (col) => col.notNull())
        .execute();

    await db.schema
        .createTable('ImportJob')
        .addColumn('id', 'text', (col) => col.primaryKey())
        .addColumn('workspaceId', 'text', (col) => col.notNull())
        .addColumn('userId', 'text', (col) => col.notNull())
        .addColumn('originalFileName', 'text', (col) => col.notNull())
        .addColumn('storedFileLocation', 'text', (col) => col.notNull())
        .addColumn('importType', sql`"ImportType"`, (col) => col.notNull().defaultTo('PRODUCT_CSV'))
        .addColumn('status', sql`"ImportJobStatus"`, (col) => col.notNull().defaultTo('PENDING'))
        .addColumn('totalRecords', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('processedRecords', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('successfulRecords', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('failedRecords', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('progressPercentage', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('columnMappings', 'jsonb', (col) => col.notNull())
        .addColumn('generalFailureMessage', 'text')
        .addColumn('lockOwner', 'text')
        .addColumn('leaseUntil', 'timestamp(3)')
        .addColumn('createdAt', 'timestamp(3)', (col) => col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`))
        .addColumn('startedAt', 'timestamp(3)')
        .addColumn('completedAt', 'timestamp(3)')
        .addColumn('updatedAt', 'timestamp(3)', (col) => col.notNull())
        .execute();

    await db.schema
        .createTable('FailedRecord')
        .addColumn('id', 'text', (col) => col.primaryKey())
        .addColumn('importJobId', 'text', (col) => col.notNull().references('ImportJob.id').onDelete('cascade'))
        .addColumn('csvRowNumber', 'integer', (col) => col.notNull())
        .addColumn('originalRowData', 'jsonb', (col) => col.notNull())
        .addColumn('mappedProductData', 'jsonb', (col) => col.notNull())
        .addColumn('errorCode', 'text', (col) => col.notNull())
        .addColumn('errorMessage', 'text', (col) => col.notNull())
        .addColumn('retryStatus', sql`"FailedRecordRetryStatus"`, (col) => col.notNull().defaultTo('NOT_RETRIED'))
        .addColumn('retryCount', 'integer', (col) => col.notNull().defaultTo(0))
        .addColumn('createdAt', 'timestamp(3)', (col) => col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`))
        .addColumn('updatedAt', 'timestamp(3)', (col) => col.notNull())
        .addColumn('lastRetryAt', 'timestamp(3)')
        .execute();

    await db.schema.createIndex('Product_workspaceId_sku_key').unique().on('Product').columns(['workspaceId', 'sku']).execute();
    await db.schema.createIndex('Product_workspaceId_status_createdAt_idx').on('Product').columns(['workspaceId', 'status', 'createdAt']).execute();
    await db.schema.createIndex('ImportJob_workspaceId_createdAt_idx').on('ImportJob').columns(['workspaceId', 'createdAt']).execute();
    await db.schema.createIndex('ImportJob_status_leaseUntil_idx').on('ImportJob').columns(['status', 'leaseUntil']).execute();
    await db.schema.createIndex('FailedRecord_importJobId_retryStatus_csvRowNumber_idx').on('FailedRecord').columns(['importJobId', 'retryStatus', 'csvRowNumber']).execute();
}

export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable('FailedRecord').execute();
    await db.schema.dropTable('ImportJob').execute();
    await db.schema.dropTable('Product').execute();
    await db.schema.dropType('FailedRecordRetryStatus').execute();
    await db.schema.dropType('ImportJobStatus').execute();
    await db.schema.dropType('ImportType').execute();
    await db.schema.dropType('ProductStatus').execute();
}
