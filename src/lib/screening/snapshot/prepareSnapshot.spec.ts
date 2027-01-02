import { describe, expect, it } from 'vitest';
import type { ItemState } from './itemStatus';
import { prepareSnapshot, type PrepareDeps } from './prepareSnapshot';
import type { SnapshotStorage, StoredFile } from './snapshotStorage';
import type { SnapshotItem } from './snapshotManifest';

const item = (key: string, size: number | null = 3): SnapshotItem => ({
	key,
	kind: 'media',
	label: key,
	url: `/f/${key}`,
	size,
	type: 'image/png'
});

function memoryStorage(initial: Record<string, StoredFile> = {}) {
	const map = new Map(Object.entries(initial));
	const storage: SnapshotStorage = {
		get: async (key) => map.get(key) ?? null,
		put: async (key, blob, sourceUrl) => void map.set(key, { blob, sourceUrl }),
		remove: async (key) => void map.delete(key),
		keys: async () => [...map.keys()]
	};
	return { storage, map };
}

function setup(over: Partial<PrepareDeps> & { storage?: SnapshotStorage } = {}) {
	const downloads: string[] = [];
	const states: Record<string, ItemState> = {};
	const deps: PrepareDeps = {
		storage: memoryStorage().storage,
		download: async (url) => {
			downloads.push(url);
			return new Blob(['abc']);
		},
		probe: async () => true,
		onChange: (key, state) => (states[key] = state),
		...over
	};
	return { deps, downloads, states };
}

describe('prepareSnapshot', () => {
	it('downloads, verifies and stores every item', async () => {
		const { deps, states } = setup();
		await prepareSnapshot([item('a'), item('b')], deps);
		expect(states.a.status).toBe('ready');
		expect(states.b.status).toBe('ready');
		expect(await deps.storage.keys()).toEqual(['a', 'b']);
	});

	it('resumes: skips items already stored and verified', async () => {
		const { storage } = memoryStorage({ a: { blob: new Blob(['abc']), sourceUrl: '/f/a' } });
		const { deps, downloads } = setup({ storage });
		await prepareSnapshot([item('a'), item('b')], deps);
		expect(downloads).toEqual(['/f/b']);
	});

	it('re-downloads a stored file whose source URL changed', async () => {
		const { storage } = memoryStorage({ a: { blob: new Blob(['abc']), sourceUrl: '/old' } });
		const { deps, downloads } = setup({ storage });
		await prepareSnapshot([item('a')], deps);
		expect(downloads).toEqual(['/f/a']);
	});

	it('re-downloads a stored file with the wrong size', async () => {
		const { storage } = memoryStorage({ a: { blob: new Blob(['ab']), sourceUrl: '/f/a' } });
		const { deps, downloads } = setup({ storage });
		await prepareSnapshot([item('a')], deps);
		expect(downloads).toEqual(['/f/a']);
	});

	it('marks a file that fails the decode probe failed and does not store it', async () => {
		const { deps, states } = setup({ probe: async () => false });
		await prepareSnapshot([item('a')], deps);
		expect(states.a).toMatchObject({ status: 'failed', reason: 'decode' });
		expect(await deps.storage.keys()).toEqual([]);
	});

	it('marks a size mismatch failed', async () => {
		const { deps, states } = setup();
		await prepareSnapshot([item('a', 99)], deps);
		expect(states.a).toMatchObject({ status: 'failed', reason: 'size' });
	});

	it('marks a network error failed and carries on', async () => {
		const { deps, states } = setup({
			download: async (url) => {
				if (url === '/f/a') throw new Error('offline');
				return new Blob(['abc']);
			}
		});
		await prepareSnapshot([item('a'), item('b')], deps);
		expect(states.a).toMatchObject({ status: 'failed', reason: 'network' });
		expect(states.b.status).toBe('ready');
	});

	it('retries only the items it is given', async () => {
		const { deps, downloads } = setup();
		await prepareSnapshot([item('b')], deps);
		expect(downloads).toEqual(['/f/b']);
	});

	it('treats a stored size of zero as unknown and relies on the decode probe', async () => {
		const { deps, states } = setup();
		await prepareSnapshot([item('a', 0)], deps);
		expect(states.a.status).toBe('ready');
	});

	it('still fails a zero-size item that does not decode', async () => {
		const { deps, states } = setup({ probe: async () => false });
		await prepareSnapshot([item('a', 0)], deps);
		expect(states.a).toMatchObject({ status: 'failed', reason: 'decode' });
	});

	it('records expected and actual bytes when the size mismatches', async () => {
		const { deps, states } = setup();
		await prepareSnapshot([item('a', 10)], deps);
		expect(states.a).toMatchObject({
			status: 'failed',
			reason: 'size',
			expectedSize: 10,
			actualSize: 3
		});
	});

	it('records the error message when the download fails', async () => {
		const { deps, states } = setup({
			download: async () => {
				throw new Error('Download failed: 404');
			}
		});
		await prepareSnapshot([item('a')], deps);
		expect(states.a).toMatchObject({
			status: 'failed',
			reason: 'network',
			message: 'Download failed: 404'
		});
	});
});
