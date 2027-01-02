import type { SnapshotItem } from './snapshotManifest';
import type { SnapshotStorage } from './snapshotStorage';

export type LocalUrls = Map<string, string>;

export async function readSnapshotUrls(
	storage: SnapshotStorage,
	items: SnapshotItem[],
	toObjectUrl: (blob: Blob) => string = (blob) => URL.createObjectURL(blob)
): Promise<LocalUrls> {
	const urls: LocalUrls = new Map();
	for (const item of items) {
		const stored = await storage.get(item.key);
		if (stored == null || stored.sourceUrl !== item.url) continue;
		urls.set(item.url, toObjectUrl(stored.blob));
	}
	return urls;
}

export function localizeUrl(urls: LocalUrls, url: string): string;
export function localizeUrl(urls: LocalUrls, url: string | null): string | null;
export function localizeUrl(urls: LocalUrls, url: string | null) {
	return url == null ? null : (urls.get(url) ?? url);
}

export function revokeSnapshotUrls(urls: LocalUrls) {
	for (const url of urls.values()) URL.revokeObjectURL(url);
}
