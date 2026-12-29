const MUSIC_MIME_TYPES = ['audio/mpeg', 'audio/wav'] as const;

export type ScreeningTrack = {
	fileId: string;
	name: string;
	url: string;
	type: string;
	size: number;
};

export function checkMusicTrack(file: { type: string; size: number }, maxSize: number) {
	if (!(MUSIC_MIME_TYPES as readonly string[]).includes(file.type.toLowerCase())) {
		return 'A music track must be an mp3 or wav file';
	}
	if (file.size <= 0) return 'The music track is empty';
	if (file.size > maxSize) return 'The music track exceeds the maximum file size';
	return null;
}

export function moveTrack(ids: string[], id: string, offset: -1 | 1) {
	const from = ids.indexOf(id);
	const to = from + offset;
	if (from < 0 || to < 0 || to >= ids.length) return ids;
	const next = [...ids];
	[next[from], next[to]] = [next[to], next[from]];
	return next;
}

export function removeTrack(ids: string[], id: string) {
	return ids.filter((existing) => existing !== id);
}
