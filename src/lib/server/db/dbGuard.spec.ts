import { describe, expect, it } from 'vitest';
import { assertSafeDatabaseTarget } from './dbGuard';

const local = 'postgresql://u:p@localhost:5432/kreacon';
const localTest = 'postgresql://u:p@localhost:5432/test';
const remoteTest = 'postgresql://u:p@db.example.com:5432/test';

describe('assertSafeDatabaseTarget', () => {
	it('allows the local dev database outside test mode', () => {
		expect(() =>
			assertSafeDatabaseTarget({ databaseUrl: local, nodeEnv: 'development', destructive: true })
		).not.toThrow();
	});

	it('allows a local database named test in test mode', () => {
		expect(() =>
			assertSafeDatabaseTarget({ databaseUrl: localTest, nodeEnv: 'test', destructive: true })
		).not.toThrow();
	});

	it('allows a database ending in _test in test mode', () => {
		expect(() =>
			assertSafeDatabaseTarget({
				databaseUrl: 'postgresql://u:p@localhost:5432/kreacon_test',
				nodeEnv: 'test',
				destructive: true
			})
		).not.toThrow();
	});

	it('rejects test mode against a database that is not a test database', () => {
		expect(() =>
			assertSafeDatabaseTarget({ databaseUrl: local, nodeEnv: 'test', destructive: false })
		).toThrow(/kreacon/);
	});

	it('rejects a destructive run against a remote host', () => {
		expect(() =>
			assertSafeDatabaseTarget({ databaseUrl: remoteTest, nodeEnv: 'test', destructive: true })
		).toThrow(/db\.example\.com/);
	});

	it('allows a non destructive run against a remote test database', () => {
		expect(() =>
			assertSafeDatabaseTarget({ databaseUrl: remoteTest, nodeEnv: 'test', destructive: false })
		).not.toThrow();
	});

	it('allows a destructive remote run when explicitly permitted', () => {
		expect(() =>
			assertSafeDatabaseTarget({
				databaseUrl: remoteTest,
				nodeEnv: 'test',
				destructive: true,
				allowRemote: true
			})
		).not.toThrow();
	});

	it('never prints the password', () => {
		expect(() =>
			assertSafeDatabaseTarget({
				databaseUrl: 'postgresql://user:secret@db.example.com:5432/test',
				nodeEnv: 'test',
				destructive: true
			})
		).toThrow(expect.not.stringContaining('secret'));
	});

	it('treats an IPv6 loopback host as local', () => {
		expect(() =>
			assertSafeDatabaseTarget({
				databaseUrl: 'postgresql://u:p@[::1]:5432/test',
				nodeEnv: 'test',
				destructive: true
			})
		).not.toThrow();
	});

	it('reads a URL-encoded database name', () => {
		expect(() =>
			assertSafeDatabaseTarget({
				databaseUrl: 'postgresql://u:p@localhost:5432/kreacon%5Ftest',
				nodeEnv: 'test',
				destructive: true
			})
		).not.toThrow();
	});
});
