import type { Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
    await db.schema.dropIndex('Product_workspaceId_sku_key').ifExists().execute();
    await db.schema.dropIndex('Product_workspaceId_status_createdAt_idx').ifExists().execute();
    await db.schema.dropIndex('ImportJob_workspaceId_createdAt_idx').ifExists().execute();

    await db.schema
        .alterTable('Product')
        .alterColumn('workspaceId', (col) => col.dropNotNull())
        .execute();
    await db.schema
        .alterTable('ImportJob')
        .alterColumn('workspaceId', (col) => col.dropNotNull())
        .alterColumn('userId', (col) => col.dropNotNull())
        .execute();

    await db.schema.createIndex('Product_sku_key').unique().on('Product').columns(['sku']).execute();
    await db.schema.createIndex('Product_status_createdAt_idx').on('Product').columns(['status', 'createdAt']).execute();
    await db.schema.createIndex('ImportJob_createdAt_idx').on('ImportJob').columns(['createdAt']).execute();
}

// ponytail: no down migration; restoring NOT NULL identity columns would require inventing values that never existed.
