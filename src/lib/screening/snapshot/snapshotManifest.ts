import { AUDIO_STAND_IN_URL } from '#lib/entries/preview';
import type { ScreeningItem } from '../buildScreeningPlan';
import { knownSize } from './itemStatus';
import type { ScreeningTrack } from '../musicTracks';

type SnapshotFile = { url: string; size: number; type: string };

export type EntryFiles = {
	media: SnapshotFile | null;
	preview: SnapshotFile | null;
	recording: SnapshotFile | null;
};

export type SnapshotItemKind = 'music' | 'stand-in' | 'preview' | 'media' | 'recording';

export type SnapshotItem = {
	key: string;
	kind: SnapshotItemKind;
	label: string;
	url: string;
	size: number | null;
	type: string | null;
};

export type SnapshotManifest = { items: SnapshotItem[] };

export function buildSnapshotManifest(
	plan: ScreeningItem[],
	files: Record<string, EntryFiles>,
	music: ScreeningTrack[]
): SnapshotManifest {
	const items = new Map<string, SnapshotItem>();
	const add = (item: SnapshotItem) => {
		if (!items.has(item.key)) items.set(item.key, item);
	};

	for (const track of music) {
		add({
			key: `music/${track.fileId}`,
			kind: 'music',
			label: track.name,
			url: track.url,
			size: knownSize(track.size),
			type: track.type
		});
	}
	add({
		key: 'stand-in',
		kind: 'stand-in',
		label: 'Stand-in',
		url: AUDIO_STAND_IN_URL,
		size: null,
		type: 'image/png'
	});

	for (const planned of plan) {
		if (planned.kind !== 'entry') continue;
		const entryFiles = files[planned.entryId];
		if (entryFiles == null) continue;
		const from = (kind: 'preview' | 'media' | 'recording', file: SnapshotFile | null) => {
			if (file == null) return;
			add({
				key: `entry/${planned.entryId}/${kind}`,
				kind,
				label: planned.title,
				url: file.url,
				size: knownSize(file.size),
				type: file.type
			});
		};
		from('preview', entryFiles.preview);
		if (planned.mediaType === 'archive') from('recording', entryFiles.recording);
		else from('media', entryFiles.media);
	}
	return { items: [...items.values()] };
}
