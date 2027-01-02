export type StoredFile = { blob: Blob; sourceUrl: string };

export type SnapshotStorage = {
	get(key: string): Promise<StoredFile | null>;
	put(key: string, blob: Blob, sourceUrl: string): Promise<void>;
	remove(key: string): Promise<void>;
	keys(): Promise<string[]>;
};

const SOURCE_HEADER = 'x-snapshot-source';
const keyUrl = (key: string) => `/__screening-snapshot/${key}`;

export function createCacheStorage(cacheName: string): SnapshotStorage {
	const open = () => caches.open(cacheName);
	return {
		async get(key) {
			const response = await (await open()).match(keyUrl(key));
			if (response == null) return null;
			return { blob: await response.blob(), sourceUrl: response.headers.get(SOURCE_HEADER) ?? '' };
		},
		async put(key, blob, sourceUrl) {
			await (
				await open()
			).put(keyUrl(key), new Response(blob, { headers: { [SOURCE_HEADER]: sourceUrl } }));
		},
		async remove(key) {
			await (await open()).delete(keyUrl(key));
		},
		async keys() {
			const requests = await (await open()).keys();
			const prefix = keyUrl('');
			return requests
				.map((r) => new URL(r.url).pathname)
				.filter((p) => p.startsWith(prefix))
				.map((p) => decodeURI(p.slice(prefix.length)));
		}
	};
}
