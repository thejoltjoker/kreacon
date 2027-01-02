// Extra arguments go to `playwright test`, e.g. `npm run test:e2e:local -- src/routes/admin`.
import { spawnSync } from 'node:child_process';

const compose = ['compose', '-f', 'docker-compose.e2e.yml'];

// Keys not set here (OAuth, ticket API, email) come from .env via dotenv, as in local dev.
const env = {
	...process.env,
	CI: 'true',
	NODE_ENV: 'test',
	PUBLIC_BASE_URL: 'http://localhost:4173',
	DATABASE_URL: 'postgresql://test:test@localhost:5499/kreacon_test',
	AZURE_STORAGE_ACCOUNT_NAME: 'devstoreaccount1',
	AZURE_STORAGE_ACCOUNT_KEY:
		'Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==',
	AZURE_STORAGE_BLOB_ENDPOINT: 'http://127.0.0.1:10010/devstoreaccount1'
};

function run(command, args, extraEnv = {}) {
	const result = spawnSync(command, args, { stdio: 'inherit', env: { ...env, ...extraEnv } });
	return result.status ?? 1;
}

let status = run('docker', [...compose, 'up', '-d', '--wait']);
try {
	if (status === 0) status = run('npm', ['run', 'db:migrate'], { DB_MIGRATING: 'true' });
	if (status === 0) status = run('npm', ['run', 'db:seed'], { DB_SEEDING: 'true' });
	if (status === 0) status = run('npx', ['playwright', 'test', ...process.argv.slice(2)]);
} finally {
	run('docker', [...compose, 'down', '--volumes']);
}
process.exit(status);
