import { describe, expect, it } from 'vitest';
import { checkMusicTrack, moveTrack, removeTrack } from './musicTracks';

const MAX = 10 * 1024 * 1024;

describe('checkMusicTrack', () => {
	it('accepts mp3 and wav within the size limit', () => {
		for (const type of ['audio/mpeg', 'audio/wav']) {
			expect(checkMusicTrack({ type, size: 1000 }, MAX)).toBeNull();
		}
		expect(checkMusicTrack({ type: 'audio/mpeg', size: MAX }, MAX)).toBeNull();
	});

	it.each(['audio/ogg', 'video/mp4', 'image/png', 'application/zip', ''])('rejects %s', (type) => {
		expect(checkMusicTrack({ type, size: 1000 }, MAX)).not.toBeNull();
	});

	it('rejects an oversize or empty file', () => {
		expect(checkMusicTrack({ type: 'audio/mpeg', size: MAX + 1 }, MAX)).not.toBeNull();
		expect(checkMusicTrack({ type: 'audio/mpeg', size: 0 }, MAX)).not.toBeNull();
	});
});

describe('moveTrack', () => {
	it('moves a track and keeps the rest in order', () => {
		expect(moveTrack(['a', 'b', 'c'], 'a', 1)).toEqual(['b', 'a', 'c']);
		expect(moveTrack(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b']);
	});

	it('leaves the list alone at the ends or for an unknown id', () => {
		expect(moveTrack(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
		expect(moveTrack(['a', 'b'], 'b', 1)).toEqual(['a', 'b']);
		expect(moveTrack(['a', 'b'], 'x', 1)).toEqual(['a', 'b']);
	});
});

describe('removeTrack', () => {
	it('drops the track', () => {
		expect(removeTrack(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
	});
});
