import { knownSize, verifyDownload, type ItemState } from './itemStatus';
import type { SnapshotItem } from './snapshotManifest';
import type { SnapshotStorage } from './snapshotStorage';

export type PrepareDeps = {
	storage: SnapshotStorage;
	download: (url: string, onProgress: (loaded: number) => void) => Promise<Blob>;
	probe: (blob: Blob, type: string | null) => Promise<boolean>;
	onChange: (key: string, state: ItemState) => void;
	signal?: AbortSignal;
};

async function verify(item: SnapshotItem, blob: Blob, deps: PrepareDeps) {
	const expectedSize = knownSize(item.size);
	const sizeMatches = expectedSize == null || expectedSize === blob.size;
	const decodes = sizeMatches ? await deps.probe(blob, item.type) : false;
	return verifyDownload({ expectedSize, actualSize: blob.size, decodes });
}

async function prepareItem(item: SnapshotItem, deps: PrepareDeps) {
	const { storage, onChange } = deps;
	const stored = await storage.get(item.key);
	if (stored != null && stored.sourceUrl === item.url) {
		onChange(item.key, { status: 'downloading', loaded: stored.blob.size });
		if ((await verify(item, stored.blob, deps)).ok) {
			onChange(item.key, { status: 'ready', loaded: stored.blob.size });
			return;
		}
	}
	onChange(item.key, { status: 'downloading', loaded: 0 });
	try {
		const blob = await deps.download(item.url, (loaded) =>
			onChange(item.key, { status: 'downloading', loaded })
		);
		const verdict = await verify(item, blob, deps);
		if (!verdict.ok) {
			await storage.remove(item.key);
			const { ok: _ok, ...failure } = verdict;
			onChange(item.key, { status: 'failed', loaded: 0, ...failure });
			return;
		}
		await storage.put(item.key, blob, item.url);
		onChange(item.key, { status: 'ready', loaded: blob.size });
	} catch (error) {
		const message = error instanceof Error ? error.message : undefined;
		onChange(item.key, { status: 'failed', loaded: 0, reason: 'network', message });
	}
}

export async function prepareSnapshot(items: SnapshotItem[], deps: PrepareDeps) {
	for (const item of items) {
		if (deps.signal?.aborted) return;
		await prepareItem(item, deps);
	}
}
