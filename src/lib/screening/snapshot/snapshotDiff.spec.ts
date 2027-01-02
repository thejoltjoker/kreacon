import { describe, expect, it } from 'vitest';
import { diffManifests, isStoredCurrent, staleKeys } from './snapshotDiff';
import type { SnapshotItem } from './snapshotManifest';

const item = (key: string, url = `/f/${key}`, size: number | null = 10): SnapshotItem => ({
	key,
	kind: 'media',
	label: key,
	url,
	size,
	type: 'image/png'
});

describe('diffManifests', () => {
	it('splits the next manifest into added, changed, unchanged and removed', () => {
		const previous = { items: [item('keep'), item('swap'), item('resize'), item('gone')] };
		const next = {
			items: [
				item('keep'),
				item('swap', '/f/swap-v2'),
				item('resize', '/f/resize', 11),
				item('new')
			]
		};
		const diff = diffManifests(previous, next);
		expect(diff.added.map((i) => i.key)).toEqual(['new']);
		expect(diff.changed.map((i) => i.key)).toEqual(['swap', 'resize']);
		expect(diff.unchanged).toEqual(['keep']);
		expect(diff.removed).toEqual(['gone']);
	});

	it('ignores a label change, since the file is the same', () => {
		const renamed = { ...item('a'), label: 'New title' };
		const diff = diffManifests({ items: [item('a')] }, { items: [renamed] });
		expect(diff.unchanged).toEqual(['a']);
		expect(diff.changed).toEqual([]);
	});

	it('reports nothing to do for identical manifests', () => {
		const manifest = { items: [item('a'), item('b')] };
		const diff = diffManifests(manifest, manifest);
		expect([diff.added, diff.changed, diff.removed]).toEqual([[], [], []]);
	});
});

describe('staleKeys', () => {
	it('lists stored files the manifest no longer has and keeps the snapshot metadata', () => {
		const manifest = { items: [item('a')] };
		expect(staleKeys(['a', 'b', 'meta/manifest', 'entry/x/media'], manifest)).toEqual([
			'b',
			'entry/x/media'
		]);
	});
});

describe('isStoredCurrent', () => {
	const stored = (size: number, sourceUrl = '/f/a') => ({
		blob: new Blob(['x'.repeat(size)]),
		sourceUrl
	});

	it('accepts a stored file with the same source and size', () => {
		expect(isStoredCurrent(item('a'), stored(10))).toBe(true);
	});

	it('accepts any size when the manifest does not know it', () => {
		expect(isStoredCurrent(item('a', '/f/a', null), stored(3))).toBe(true);
	});

	it('accepts any size when the manifest size is zero', () => {
		expect(isStoredCurrent(item('a', '/f/a', 0), stored(3))).toBe(true);
	});

	it('rejects a missing, re-sourced or differently sized file', () => {
		expect(isStoredCurrent(item('a'), null)).toBe(false);
		expect(isStoredCurrent(item('a'), stored(10, '/old'))).toBe(false);
		expect(isStoredCurrent(item('a'), stored(9))).toBe(false);
	});
});
