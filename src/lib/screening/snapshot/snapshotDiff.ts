import type { SnapshotItem, SnapshotManifest } from './snapshotManifest';
import type { StoredFile } from './snapshotStorage';

export const METADATA_PREFIX = 'meta/';

const sameFile = (a: SnapshotItem, b: SnapshotItem) =>
	a.url === b.url && a.size === b.size && a.type === b.type;

/** What a re-prepare has to do to turn the stored manifest into the next one. */
export function diffManifests(previous: SnapshotManifest, next: SnapshotManifest) {
	const before = new Map(previous.items.map((item) => [item.key, item]));
	const nextKeys = new Set(next.items.map((item) => item.key));
	const added: SnapshotItem[] = [];
	const changed: SnapshotItem[] = [];
	const unchanged: string[] = [];
	for (const item of next.items) {
		const old = before.get(item.key);
		if (old == null) added.push(item);
		else if (sameFile(old, item)) unchanged.push(item.key);
		else changed.push(item);
	}
	const removed = previous.items.filter((item) => !nextKeys.has(item.key)).map((item) => item.key);
	return { added, changed, unchanged, removed };
}

/** Stored files no item of the manifest points at. The snapshot metadata is kept. */
export function staleKeys(storedKeys: string[], manifest: SnapshotManifest) {
	const wanted = new Set(manifest.items.map((item) => item.key));
	return storedKeys.filter((key) => !key.startsWith(METADATA_PREFIX) && !wanted.has(key));
}

/** A quick check, without decoding, that the stored file is the one the item describes. */
export function isStoredCurrent(item: SnapshotItem, stored: StoredFile | null) {
	if (stored == null || stored.sourceUrl !== item.url) return false;
	return item.size == null || item.size === stored.blob.size;
}
