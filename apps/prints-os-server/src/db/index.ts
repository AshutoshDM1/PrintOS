import { defineRelations, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { authRelations } from './schema/auth-schema.js';
import { blogRelations } from './schema/blog-schema.js';
import * as schema from './schema.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Missing required environment variable: DATABASE_URL');
}

export const pool = new Pool({
  connectionString: databaseUrl,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export const appRelations = defineRelations(schema);

export const relations = {
  ...appRelations,
  ...authRelations,
  ...blogRelations,
};

export const db = drizzle({
  client: pool,
  relations,
});

export type Database = typeof db;

export async function pingDatabase(): Promise<boolean> {
  await db.execute(sql`select 1`);
  return true;
}
