import 'dotenv/config';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { FileMigrationProvider, Migrator } from 'kysely/migration';
import { createDatabase } from '../src/database/database.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new TypeError('DATABASE_URL is required');

const db = createDatabase(connectionString);
const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({ fs, path, migrationFolder: path.resolve('migrations') }),
});

const { error, results } = await migrator.migrateToLatest();
for (const result of results ?? []) console.log(`${result.status}: ${result.migrationName}`);
await db.destroy();
if (error) throw error;
