import { describe, expect, it } from 'vitest';
import { mayForgeClientIp } from './forgedClientIp';

describe('mayForgeClientIp', () => {
	it('is honoured only for a flagged, non-production server without a proxy header', () => {
		expect(
			mayForgeClientIp({ forgeFlag: true, nodeEnv: 'development', addressHeader: undefined })
		).toBe(true);
	});

	it('is off without the flag', () => {
		expect(
			mayForgeClientIp({ forgeFlag: false, nodeEnv: 'development', addressHeader: undefined })
		).toBe(false);
	});

	it('is off in production', () => {
		expect(
			mayForgeClientIp({ forgeFlag: true, nodeEnv: 'production', addressHeader: undefined })
		).toBe(false);
	});

	it('is off behind a proxy header, even when NODE_ENV is not production', () => {
		expect(
			mayForgeClientIp({ forgeFlag: true, nodeEnv: 'development', addressHeader: 'x-client-ip' })
		).toBe(false);
	});
});
