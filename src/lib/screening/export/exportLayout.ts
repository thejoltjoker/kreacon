import { AUDIO_STAND_IN_URL } from '#lib/entries/preview';
import { ExtensionMap } from '#lib/types/mediaTypes';
import type { ScreeningItem } from '../buildScreeningPlan';
import type { ScreeningTrack } from '../musicTracks';
import { musicShouldPlay } from '../screeningMusic';
import type { EntryFiles } from '../snapshot/snapshotManifest';

export const EXPORT_FPS = 25;
export const DIP_FRAMES = 12;
const LIVE_CARD_MS = 10_000;
const HELD_CARD_MS = 10_000;
const HAND_END_CARD_MS = 5_000;
export const FALLBACK_MEDIA_MS = 10_000;

const ALLOWED_EXTENSIONS: readonly string[] = [
	...ExtensionMap.image,
	...ExtensionMap.video,
	...ExtensionMap.audio
];

export type CardSpec =
	| { kind: 'pre-show' }
	| { kind: 'title' }
	| { kind: 'category-card'; categoryName: string; entryCount: number }
	| {
			kind: 'entry-card';
			entryId: string;
			title: string;
			author: string;
			categoryName: string;
			n: number;
			total: number;
			previewKey: string;
	  }
	| { kind: 'hand-operated-end' }
	| { kind: 'outro' }
	| {
			kind: 'overlay';
			entryId: string;
			title: string;
			author: string;
			categoryName: string;
			n: number;
			total: number;
	  };

export type ExportFile = {
	path: string;
	source: { type: 'snapshot'; key: string } | { type: 'card'; card: CardSpec };
	offAllowList: boolean;
};

export type SpineRole =
	| { type: 'pre-show' }
	| { type: 'title' }
	| { type: 'category'; name: string; index: number; entryCount: number; repeat: boolean }
	| { type: 'hand-end' }
	| { type: 'outro' }
	| {
			type: 'entry';
			entryId: string;
			title: string;
			author: string;
			categoryName: string;
			n: number;
			total: number;
			live: boolean;
			part: 'card' | 'media';
	  };

export type SpineClip = {
	name: string;
	path: string;
	startFrame: number;
	durationFrames: number;
	hasAudio: boolean;
	isStill: boolean;
	marker: string | null;
	role: SpineRole;
};

export type ConnectedClip = {
	name: string;
	path: string;
	startFrame: number;
	durationFrames: number;
	sourceStartFrame: number;
	sourceFrames: number;
	isAudio: boolean;
};

export type ExportLayout = {
	eventName: string;
	folderName: string;
	files: ExportFile[];
	spine: SpineClip[];
	overlays: ConnectedClip[];
	entryAudio: ConnectedClip[];
	screeningMusic: ConnectedClip[];
	totalFrames: number;
	warnings: string[];
};

export type ExportInput = {
	eventSlug: string;
	eventName: string;
	plan: ScreeningItem[];
	files: Record<string, EntryFiles>;
	music: ScreeningTrack[];
	durationsMs: Record<string, number>;
};

type FileRef = { url: string; type: string };
const toFrames = (ms: number) => Math.max(1, Math.round((ms * EXPORT_FPS) / 1000));

const slug = (text: string) =>
	text
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '') || 'untitled';

const TYPE_EXTENSIONS: Record<string, string> = {
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/gif': 'gif',
	'image/webp': 'webp',
	'video/mp4': 'mp4',
	'video/quicktime': 'mov',
	'audio/mpeg': 'mp3',
	'audio/wav': 'wav'
};

function fileExtension(ref: FileRef) {
	const path = ref.url.split(/[?#]/)[0];
	const match = /\.([A-Za-z0-9]+)$/.exec(path);
	return (match?.[1] ?? TYPE_EXTENSIONS[ref.type.toLowerCase()] ?? 'bin').toLowerCase();
}

function musicFileName(index: number, track: ScreeningTrack) {
	const base = track.name.replace(/\.[A-Za-z0-9]+$/, '');
	return `music/${String(index + 1).padStart(2, '0')}_${slug(base)}.${fileExtension(track)}`;
}

type Builder = {
	input: ExportInput;
	files: ExportFile[];
	spine: SpineClip[];
	overlays: ConnectedClip[];
	entryAudio: ConnectedClip[];
	warnings: string[];
	cursor: number;
	sequence: number;
};

const pad = (number: number) => String(number).padStart(3, '0');
const stem = (path: string) => path.slice('media/'.length).replace(/\.[^.]+$/, '');
const fixedMs = (item: ScreeningItem, fallback: number) =>
	item.duration.rule === 'fixed' ? item.duration.ms : fallback;

function addFile(b: Builder, path: string, source: ExportFile['source'], extension: string) {
	b.files.push({ path, source, offAllowList: !ALLOWED_EXTENSIONS.includes(extension) });
	return path;
}

function pushClip(b: Builder, clip: Omit<SpineClip, 'startFrame'>) {
	b.spine.push({ ...clip, startFrame: b.cursor });
	b.cursor += clip.durationFrames;
}

function addCardFile(b: Builder, number: number, parts: string[], card: CardSpec) {
	return addFile(
		b,
		`media/${[pad(number), ...parts].join('_')}.png`,
		{ type: 'card', card },
		'png'
	);
}

function addCard(
	b: Builder,
	parts: string[],
	spec: CardSpec,
	role: SpineRole,
	ms: number,
	marker: string | null = null
) {
	b.sequence += 1;
	const path = addCardFile(b, b.sequence, parts, spec);
	pushClip(b, {
		name: stem(path),
		path,
		durationFrames: toFrames(ms),
		hasAudio: false,
		isStill: true,
		marker,
		role
	});
}

function entryRole(item: EntryItemLike, live: boolean, part: 'card' | 'media'): SpineRole {
	return {
		type: 'entry',
		entryId: item.entryId,
		title: item.title,
		author: item.author,
		categoryName: item.categoryName,
		n: item.n,
		total: item.total,
		live,
		part
	};
}

type EntryItemLike = Extract<ScreeningItem, { kind: 'entry' | 'entry-card' }>;

function addEntryCard(
	b: Builder,
	item: Extract<ScreeningItem, { kind: 'entry-card' }>,
	next?: ScreeningItem
) {
	const live = next?.kind === 'entry' && next.duration.rule === 'manual';
	const hasPreview = b.input.files[item.entryId]?.preview != null;
	addCard(
		b,
		[slug(item.categoryName), item.entryId, 'entry-card'],
		{
			kind: 'entry-card',
			entryId: item.entryId,
			title: item.title,
			author: item.author,
			categoryName: item.categoryName,
			n: item.n,
			total: item.total,
			previewKey: hasPreview ? `entry/${item.entryId}/preview` : 'stand-in'
		},
		entryRole(item, live, 'card'),
		live ? LIVE_CARD_MS : fixedMs(item, HELD_CARD_MS),
		live ? `LIVE: ${item.title}` : null
	);
}

function measured(b: Builder, key: string, label: string) {
	const ms = b.input.durationsMs[key];
	if (ms != null && ms > 0) return ms;
	b.warnings.push(
		`Could not read the length of ${label}; a ${FALLBACK_MEDIA_MS / 1000} s placeholder is used.`
	);
	return FALLBACK_MEDIA_MS;
}

function addEntry(b: Builder, item: Extract<ScreeningItem, { kind: 'entry' }>) {
	const entryFiles = b.input.files[item.entryId];
	const mediaKind = item.mediaType === 'archive' ? 'recording' : 'media';
	const mediaRef = entryFiles?.[mediaKind];
	if (mediaRef == null) {
		b.warnings.push(`No file for ${item.title} (${item.entryId}); it is skipped.`);
		return;
	}
	const before = b.cursor;
	b.sequence += 1;
	const number = b.sequence;
	const mediaKey = `entry/${item.entryId}/${mediaKind}`;
	const frames = toFrames(
		item.duration.rule === 'fixed'
			? item.duration.ms
			: measured(b, mediaKey, `${item.title} (${item.entryId})`)
	);
	const parts = (kind: string) => [slug(item.categoryName), item.entryId, kind];
	const copy = (kind: string, key: string, ref: FileRef) =>
		addFile(
			b,
			`media/${[pad(number), ...parts(kind)].join('_')}.${fileExtension(ref)}`,
			{ type: 'snapshot', key },
			fileExtension(ref)
		);
	const mediaPath = copy(mediaKind, mediaKey, mediaRef);
	const visual = { durationFrames: frames, marker: null, role: entryRole(item, false, 'media') };

	if (item.mediaType === 'audio') {
		const preview = entryFiles?.preview;
		const previewPath = preview
			? copy('preview', `entry/${item.entryId}/preview`, preview)
			: copy('preview', 'stand-in', { url: AUDIO_STAND_IN_URL, type: 'image/png' });
		pushClip(b, {
			...visual,
			name: stem(previewPath),
			path: previewPath,
			hasAudio: false,
			isStill: true
		});
		b.entryAudio.push({
			name: stem(mediaPath),
			path: mediaPath,
			startFrame: before,
			durationFrames: frames,
			sourceStartFrame: 0,
			sourceFrames: frames,
			isAudio: true
		});
	} else {
		pushClip(b, {
			...visual,
			name: stem(mediaPath),
			path: mediaPath,
			hasAudio: item.mediaType !== 'image',
			isStill: item.mediaType === 'image'
		});
	}
	const overlayPath = addCardFile(b, number, parts('overlay'), {
		kind: 'overlay',
		entryId: item.entryId,
		title: item.title,
		author: item.author,
		categoryName: item.categoryName,
		n: item.n,
		total: item.total
	});
	b.overlays.push({
		name: stem(overlayPath),
		path: overlayPath,
		startFrame: before,
		durationFrames: frames,
		sourceStartFrame: 0,
		sourceFrames: frames,
		isAudio: false
	});
}

function addPlanItem(b: Builder, item: ScreeningItem, next?: ScreeningItem) {
	switch (item.kind) {
		case 'pre-show':
			return addCard(b, ['preshow'], { kind: 'pre-show' }, { type: 'pre-show' }, HELD_CARD_MS);
		case 'title':
			return addCard(
				b,
				['title'],
				{ kind: 'title' },
				{ type: 'title' },
				fixedMs(item, HELD_CARD_MS)
			);
		case 'category-card':
			return addCard(
				b,
				[slug(item.categoryName), 'category-card'],
				{ kind: 'category-card', categoryName: item.categoryName, entryCount: item.entryCount },
				{
					type: 'category',
					name: item.categoryName,
					index: item.categoryIndex,
					entryCount: item.entryCount,
					repeat: item.repeat
				},
				fixedMs(item, HELD_CARD_MS)
			);
		case 'hand-operated-end':
			return addCard(
				b,
				['hand-end'],
				{ kind: 'hand-operated-end' },
				{ type: 'hand-end' },
				HAND_END_CARD_MS
			);
		case 'outro':
			return addCard(b, ['outro'], { kind: 'outro' }, { type: 'outro' }, HELD_CARD_MS);
		case 'entry-card':
			return addEntryCard(b, item, next);
		case 'entry':
			if (item.duration.rule !== 'manual') addEntry(b, item);
	}
}

export function buildExportLayout(input: ExportInput): ExportLayout {
	const b: Builder = {
		input,
		files: [],
		spine: [],
		overlays: [],
		entryAudio: [],
		warnings: [],
		cursor: 0,
		sequence: 0
	};
	const itemRanges = input.plan.map((item, index) => {
		const start = b.cursor;
		addPlanItem(b, item, input.plan[index + 1]);
		return { start, end: b.cursor };
	});
	const screeningMusic = layMusic(input, itemRanges, b.files, b.warnings, b.cursor);
	return {
		eventName: input.eventName,
		folderName: `${input.eventSlug}-screening`,
		files: b.files,
		spine: b.spine,
		overlays: b.overlays,
		entryAudio: b.entryAudio,
		screeningMusic,
		totalFrames: b.cursor,
		warnings: b.warnings
	};
}

function layMusic(
	input: ExportInput,
	ranges: { start: number; end: number }[],
	files: ExportFile[],
	warnings: string[],
	totalFrames: number
): ConnectedClip[] {
	const tracks = input.music.flatMap((track, index) => {
		const key = `music/${track.fileId}`;
		const ms = input.durationsMs[key];
		if (ms == null || ms <= 0) {
			warnings.push(`Could not read the length of the music track ${track.name}; it is skipped.`);
			return [];
		}
		const path = musicFileName(index, track);
		files.push({
			path,
			source: { type: 'snapshot', key },
			offAllowList: !ALLOWED_EXTENSIONS.includes(fileExtension(track))
		});
		return [
			{
				path,
				name: path.slice('music/'.length).replace(/\.[^.]+$/, ''),
				frames: toFrames(ms)
			}
		];
	});
	if (tracks.length === 0) return [];
	const loopFrames = tracks.reduce((sum, track) => sum + track.frames, 0);

	const runs: { start: number; end: number }[] = [];
	input.plan.forEach((_, index) => {
		const range = ranges[index];
		if (range.end === range.start || !musicShouldPlay(input.plan, index)) return;
		const last = runs.at(-1);
		if (last && last.end === range.start) last.end = range.end;
		else runs.push({ ...range });
	});

	const clips: ConnectedClip[] = [];
	let played = 0;
	for (const run of runs) {
		let at = run.start;
		while (at < Math.min(run.end, totalFrames)) {
			let offset = played % loopFrames;
			let trackIndex = 0;
			while (offset >= tracks[trackIndex].frames) {
				offset -= tracks[trackIndex].frames;
				trackIndex += 1;
			}
			const track = tracks[trackIndex];
			const length = Math.min(track.frames - offset, run.end - at);
			clips.push({
				name: track.name,
				path: track.path,
				startFrame: at,
				durationFrames: length,
				sourceStartFrame: offset,
				sourceFrames: track.frames,
				isAudio: true
			});
			at += length;
			played += length;
		}
	}
	return clips;
}
