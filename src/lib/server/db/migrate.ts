import { migrate } from 'drizzle-orm/postgres-js/migrator';
import config from '../../../../drizzle.config';
import { db, connection } from './index';
import env from '#lib/env';
import { assertSafeDatabaseTarget } from './dbGuard';

if (!env.DB_MIGRATING) {
	throw new Error('You must set DB_MIGRATING to "true" when running migrations');
}

assertSafeDatabaseTarget({
	databaseUrl: env.DATABASE_URL,
	nodeEnv: process.env.NODE_ENV,
	destructive: false
});

await migrate(db, { migrationsFolder: config.out! });

await connection.end();
