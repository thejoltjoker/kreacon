import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from '../buildScreeningPlan';
import { buildSnapshotManifest, type EntryFiles } from './snapshotManifest';

const entry = (
	entryId: string,
	mediaType: 'image' | 'video' | 'audio' | 'archive'
): ScreeningItem => ({
	kind: 'entry',
	entryId,
	title: entryId,
	author: 'a',
	categoryName: 'c',
	n: 1,
	total: 1,
	mediaType,
	mediaId: 'm',
	previewId: null,
	recordingId: null,
	duration: { rule: 'media' }
});

const file = (url: string, size = 10, type = 'image/png') => ({ url, size, type });

const files: Record<string, EntryFiles> = {
	a: { media: file('/m/a.png'), preview: file('/p/a.png'), recording: null },
	b: { media: file('/m/b.mp4', 20, 'video/mp4'), preview: null, recording: null },
	c: {
		media: file('/m/c.zip'),
		preview: file('/p/c.png'),
		recording: file('/r/c.mp4', 30, 'video/mp4')
	}
};

const music = [{ fileId: 'f1', name: 'Track', url: '/music/t.mp3', type: 'audio/mpeg', size: 99 }];

describe('buildSnapshotManifest', () => {
	it('lists files in Screening order with the stand-in and music', () => {
		const plan: ScreeningItem[] = [
			{ kind: 'pre-show', duration: { rule: 'held' } },
			entry('a', 'image'),
			entry('b', 'video')
		];
		const manifest = buildSnapshotManifest(plan, files, music);
		expect(manifest.items.map((i) => i.key)).toEqual([
			'music/f1',
			'stand-in',
			'entry/a/preview',
			'entry/a/media',
			'entry/b/media'
		]);
		expect(manifest.items[0]).toMatchObject({ url: '/music/t.mp3', size: 99, kind: 'music' });
	});

	it('treats a stored size of zero as unknown', () => {
		const zero = { a: { media: file('/m/a.png', 0), preview: null, recording: null } };
		const manifest = buildSnapshotManifest([entry('a', 'image')], zero, [{ ...music[0], size: 0 }]);
		expect(manifest.items.map((i) => i.size)).toEqual([null, null, null]);
	});

	it('takes the Recording, not the archive, for an archive Entry', () => {
		const manifest = buildSnapshotManifest([entry('c', 'archive')], files, []);
		const keys = manifest.items.map((i) => i.key);
		expect(keys).toContain('entry/c/recording');
		expect(keys).not.toContain('entry/c/media');
	});

	it('skips media of an archive Entry without a Recording', () => {
		const noRecording = { c: { ...files.c, recording: null } };
		const keys = buildSnapshotManifest([entry('c', 'archive')], noRecording, []).items.map(
			(i) => i.key
		);
		expect(keys).toEqual(['stand-in', 'entry/c/preview']);
	});

	it('does not repeat an Entry shown twice', () => {
		const plan = [entry('a', 'image'), entry('a', 'image')];
		const keys = buildSnapshotManifest(plan, files, []).items.map((i) => i.key);
		expect(keys.filter((k) => k === 'entry/a/media')).toHaveLength(1);
	});
});
