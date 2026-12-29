import { describe, expect, it } from 'vitest';
import { buildScreeningPlan, type PlanEntry } from '../buildScreeningPlan';
import type { EntryFiles } from '../snapshot/snapshotManifest';
import { buildExportLayout, type ExportInput } from './exportLayout';
import { writeFcpxml } from './fcpxml';
import { writeReadme } from './readme';
import { writeRunSheet } from './runSheet';

const entry = (
	id: string,
	eventCategoryId: number,
	categoryName: string,
	mediaType: PlanEntry['mediaType'],
	extra: Partial<PlanEntry> = {}
): PlanEntry => ({
	id,
	title: `Title ${id}`,
	author: `author-${id}`,
	eventCategoryId,
	categoryName,
	mediaType,
	mediaId: `m-${id}`,
	previewId: null,
	recordingId: null,
	status: 'published',
	ticketStatus: 'active',
	...extra
});

const file = (url: string, type: string) => ({ url, size: 100, type });

const entries = [
	entry('Pixel', 1, 'Freestyle Graphics', 'image'),
	entry('Clip', 2, 'Video & Motion', 'video'),
	entry('Tune', 3, 'Music', 'audio'),
	entry('Quiet', 3, 'Music', 'audio', { previewId: 'p' }),
	entry('Game', 4, 'Realtime', 'archive', { recordingId: 'r' }),
	entry('Demo', 4, 'Realtime', 'archive')
];

const files: Record<string, EntryFiles> = {
	Pixel: { media: file('/f/pixel.png', 'image/png'), preview: null, recording: null },
	Clip: { media: file('/f/clip.MOV', 'video/quicktime'), preview: null, recording: null },
	Tune: { media: file('/f/tune.mp3', 'audio/mpeg'), preview: null, recording: null },
	Quiet: {
		media: file('/f/quiet.wav', 'audio/wav'),
		preview: file('/f/quiet.jpg', 'image/jpeg'),
		recording: null
	},
	Game: {
		media: file('/f/game.zip', 'application/zip'),
		preview: null,
		recording: file('/f/game.avi', 'video/x-msvideo')
	},
	Demo: { media: file('/f/demo.zip', 'application/zip'), preview: null, recording: null }
};

const plan = buildScreeningPlan(
	{
		categoryOrder: [1, 2, 3, 4],
		seed: 1,
		locked: true,
		frozenEntryOrder: ['Pixel', 'Clip', 'Tune', 'Quiet', 'Game', 'Demo'],
		categoryCardMs: 5000,
		entryCardMs: 5000,
		stillMs: 15000
	},
	entries
);

const input: ExportInput = {
	eventSlug: 'beacon-2026',
	eventName: 'Beacon 2026',
	plan,
	files,
	music: [
		{ fileId: 'f1', name: 'Neon Drive.mp3', url: '/m/neon.mp3', type: 'audio/mpeg', size: 1 },
		{ fileId: 'f2', name: 'Chip Tune.wav', url: '/m/chip.wav', type: 'audio/wav', size: 1 }
	],
	durationsMs: {
		'entry/Clip/media': 30000,
		'entry/Tune/media': 120000,
		'entry/Quiet/media': 60000,
		'entry/Game/recording': 45000,
		'music/f1': 40000,
		'music/f2': 30000
	}
};

const layout = buildExportLayout(input);

describe('export layout', () => {
	it('names media files with a global sequence number in Screening order', () => {
		expect(layout.files.map((f) => f.path)).toMatchSnapshot();
	});

	it('shares the Entry number with its overlay', () => {
		const paths = layout.files.map((f) => f.path);
		const media = paths.find((p) => p.includes('_Pixel_media'));
		const overlay = paths.find((p) => p.includes('_Pixel_overlay'));
		expect(media?.slice(0, 10)).toBe('media/005_');
		expect(overlay?.slice(0, 10)).toBe('media/005_');
	});

	it('holds a hand-operated Entry on a 10 s card with a LIVE marker and no overlay', () => {
		const card = layout.spine.find((c) => c.marker === 'LIVE: Title Demo');
		expect(card?.durationFrames).toBe(250);
		expect(layout.files.some((f) => f.path.includes('Demo_overlay'))).toBe(false);
		expect(layout.files.some((f) => f.path.includes('Demo_media'))).toBe(false);
	});

	it('rounds durations to frames at 25 fps', () => {
		const video = layout.spine.find((c) => c.path.includes('Clip_media'));
		expect(video?.durationFrames).toBe(750);
	});

	it('plays the Screening music under the pre-show and still Categories only', () => {
		const first = layout.screeningMusic[0];
		expect(first.startFrame).toBe(0);
		expect(first.path).toBe('music/01_neon-drive.mp3');
		expect(layout.screeningMusic.every((c) => c.startFrame < layout.spine[5].startFrame + 1)).toBe(
			true
		);
	});

	it('flags files off the allow-list', () => {
		expect(writeReadme(layout)).toContain('media/016_realtime_Game_recording.avi');
	});
});

describe('writers', () => {
	it('writes the FCPXML with dips', () => {
		expect(writeFcpxml(layout, { transitions: true })).toMatchSnapshot();
	});

	it('writes the FCPXML with hard cuts', () => {
		expect(writeFcpxml(layout, { transitions: false })).not.toContain('<transition');
	});

	it('writes the run sheet', () => {
		expect(writeRunSheet(layout)).toMatchSnapshot();
	});

	it('writes the README', () => {
		expect(writeReadme(layout)).toMatchSnapshot();
	});
});
