const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

type GuardInput = {
	databaseUrl: string;
	nodeEnv: string | undefined;
	destructive: boolean;
	allowRemote?: boolean;
};

export function assertSafeDatabaseTarget({
	databaseUrl,
	nodeEnv,
	destructive,
	allowRemote = false
}: GuardInput) {
	const { hostname, pathname } = new URL(databaseUrl);
	const database = decodeURIComponent(pathname.slice(1));
	const target = `${hostname}/${database}`;

	if (nodeEnv === 'test' && !/(^|_)test$/.test(database)) {
		throw new Error(
			`NODE_ENV=test needs a database named "test" or ending in "_test", got ${target}. Export DATABASE_URL for the test database first.`
		);
	}

	if (destructive && !allowRemote && !LOCAL_HOSTS.has(hostname)) {
		throw new Error(
			`Refusing to reset a remote database (${target}). Set ALLOW_REMOTE_DB_RESET=true to override.`
		);
	}
}
