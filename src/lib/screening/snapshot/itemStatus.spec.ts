import { describe, expect, it } from 'vitest';
import { summarizeSnapshot, verifyDownload, type ItemState } from './itemStatus';

describe('verifyDownload', () => {
	it('accepts a matching size that decodes', () => {
		expect(verifyDownload({ expectedSize: 10, actualSize: 10, decodes: true })).toEqual({
			ok: true
		});
	});
	it('rejects a file that fails the decode probe', () => {
		expect(verifyDownload({ expectedSize: 10, actualSize: 10, decodes: false })).toEqual({
			ok: false,
			reason: 'decode'
		});
	});
	it('reports expected and actual bytes on a size mismatch', () => {
		expect(verifyDownload({ expectedSize: 10, actualSize: 9, decodes: true })).toEqual({
			ok: false,
			reason: 'size',
			expectedSize: 10,
			actualSize: 9
		});
	});
	it('treats a stored size of zero as unknown', () => {
		expect(verifyDownload({ expectedSize: 0, actualSize: 5, decodes: true })).toEqual({ ok: true });
		expect(verifyDownload({ expectedSize: 0, actualSize: 5, decodes: false })).toEqual({
			ok: false,
			reason: 'decode'
		});
	});
	it('only probes when the expected size is unknown', () => {
		expect(verifyDownload({ expectedSize: null, actualSize: 5, decodes: true })).toEqual({
			ok: true
		});
	});
});

const state = (status: ItemState['status'], loaded = 0): ItemState => ({ status, loaded });

describe('summarizeSnapshot', () => {
	it('is ready only when every item is ready', () => {
		const sizes = [10, 10];
		expect(summarizeSnapshot(sizes, [state('ready', 10), state('ready', 10)]).isReady).toBe(true);
		expect(summarizeSnapshot(sizes, [state('ready', 10), state('downloading', 4)]).isReady).toBe(
			false
		);
		expect(summarizeSnapshot(sizes, [state('ready', 10), state('failed')]).isReady).toBe(false);
	});
	it('is not ready for an empty snapshot', () => {
		expect(summarizeSnapshot([], []).isReady).toBe(false);
	});
	it('counts statuses and byte progress', () => {
		const summary = summarizeSnapshot(
			[10, 30, 60],
			[state('ready', 10), state('downloading', 15), state('pending')]
		);
		expect(summary).toMatchObject({ total: 3, ready: 1, downloading: 1, pending: 1, failed: 0 });
		expect(summary.progress).toBeCloseTo(0.25);
	});
	it('counts ready items fully when sizes are unknown', () => {
		expect(summarizeSnapshot([null, null], [state('ready'), state('pending')]).progress).toBe(0.5);
	});
	it('allows a warned Start once nothing is in flight', () => {
		expect(summarizeSnapshot([1, 1], [state('ready', 1), state('failed')]).startWarning).toBe(true);
		expect(summarizeSnapshot([1, 1], [state('ready', 1), state('ready', 1)]).startWarning).toBe(
			false
		);
	});
});
