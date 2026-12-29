import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import env from '../../env';

export const connection = postgres(env.DATABASE_URL, {
	max: env.DB_MIGRATING || env.DB_SEEDING ? 1 : undefined,
	onnotice: env.DB_SEEDING ? () => {} : undefined
});

export const db = drizzle(connection, {
	schema,
	logger: true
});

export type db = typeof db;
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export default db;
