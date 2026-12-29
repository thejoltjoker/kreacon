import { describe, expect, it } from 'vitest';
import { localizeUrl, readSnapshotUrls } from './snapshotReader';
import type { SnapshotItem } from './snapshotManifest';
import type { SnapshotStorage } from './snapshotStorage';

const item = (key: string, url: string): SnapshotItem => ({
	key,
	kind: 'media',
	label: key,
	url,
	size: null,
	type: null
});

describe('readSnapshotUrls', () => {
	it('maps each stored source URL to a local URL and skips missing or stale files', async () => {
		const stored: Record<string, { blob: Blob; sourceUrl: string }> = {
			a: { blob: new Blob(['x']), sourceUrl: '/f/a' },
			stale: { blob: new Blob(['x']), sourceUrl: '/old' }
		};
		const storage = {
			get: async (key: string) => stored[key] ?? null
		} as unknown as SnapshotStorage;
		const urls = await readSnapshotUrls(
			storage,
			[item('a', '/f/a'), item('b', '/f/b'), item('stale', '/f/stale')],
			() => 'blob:local'
		);
		expect([...urls.keys()]).toEqual(['/f/a']);
		expect(localizeUrl(urls, '/f/a')).toBe('blob:local');
		expect(localizeUrl(urls, '/f/b')).toBe('/f/b');
	});
});
