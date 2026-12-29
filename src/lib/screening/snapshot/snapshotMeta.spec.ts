import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from '../buildScreeningPlan';
import {
	buildSnapshotMeta,
	isOutOfDate,
	loadSnapshotMeta,
	saveSnapshotMeta,
	type PlayerData
} from './snapshotMeta';
import type { SnapshotStorage, StoredFile } from './snapshotStorage';

const plan: ScreeningItem[] = [
	{ kind: 'pre-show', duration: { rule: 'held' } },
	{
		kind: 'category-card',
		eventCategoryId: 1,
		categoryName: 'Demo',
		categoryIndex: 0,
		categoryCount: 1,
		entryCount: 0,
		repeat: false,
		duration: { rule: 'fixed', ms: 5000 }
	}
];

const data = (): PlayerData => ({
	event: { name: 'Beacon', tagline: 'Hello' },
	plan,
	files: {},
	music: [],
	qr: 'data:image/png;base64,AAA'
});

function memoryStorage(): SnapshotStorage {
	const map = new Map<string, StoredFile>();
	return {
		get: async (key) => map.get(key) ?? null,
		put: async (key, blob, sourceUrl) => void map.set(key, { blob, sourceUrl }),
		remove: async (key) => void map.delete(key),
		keys: async () => [...map.keys()]
	};
}

describe('isOutOfDate', () => {
	it('is false for the same server state', () => {
		expect(isOutOfDate(buildSnapshotMeta(data()), buildSnapshotMeta(data()))).toBe(false);
	});

	it('is true when a timing changes in the plan', () => {
		const changed = data();
		changed.plan = [
			plan[0],
			{ ...plan[1], duration: { rule: 'fixed', ms: 8000 } } as ScreeningItem
		];
		expect(isOutOfDate(buildSnapshotMeta(data()), buildSnapshotMeta(changed))).toBe(true);
	});

	it('is true when an Entry is hidden, so its file leaves the manifest', () => {
		const withEntry = data();
		withEntry.plan = [
			...plan,
			{
				kind: 'entry',
				entryId: 'e1',
				title: 'T',
				author: 'a',
				categoryName: 'Demo',
				n: 1,
				total: 1,
				mediaType: 'image',
				mediaId: 'm',
				previewId: null,
				recordingId: null,
				duration: { rule: 'fixed', ms: 1000 }
			}
		];
		expect(isOutOfDate(buildSnapshotMeta(withEntry), buildSnapshotMeta(data()))).toBe(true);
	});

	it('is true when the event text changes', () => {
		const renamed = { ...data(), event: { name: 'Beacon 2', tagline: 'Hello' } };
		expect(isOutOfDate(buildSnapshotMeta(data()), buildSnapshotMeta(renamed))).toBe(true);
	});
});

describe('saved snapshot metadata', () => {
	it('round trips through storage', async () => {
		const storage = memoryStorage();
		const meta = buildSnapshotMeta(data());
		await saveSnapshotMeta(storage, meta);
		expect(await loadSnapshotMeta(storage)).toEqual(meta);
	});

	it('is null when nothing was saved', async () => {
		expect(await loadSnapshotMeta(memoryStorage())).toBeNull();
	});

	it('is null for an unreadable or older shape', async () => {
		const storage = memoryStorage();
		await storage.put('meta/manifest', new Blob(['{"manifest":{"items":[]},"plan":[]}']), '');
		expect(await loadSnapshotMeta(storage)).toBeNull();
		await storage.put('meta/manifest', new Blob(['not json']), '');
		expect(await loadSnapshotMeta(storage)).toBeNull();
	});
});
