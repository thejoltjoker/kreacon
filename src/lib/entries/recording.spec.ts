import { describe, expect, it } from 'vitest';
import { categoryAcceptsRecording, checkRecording } from './recording';

const MAX = 100 * 1024 * 1024;

describe('categoryAcceptsRecording', () => {
	it('accepts a Recording only in archive Categories', () => {
		expect(categoryAcceptsRecording('archive')).toBe(true);
		expect(categoryAcceptsRecording('image')).toBe(false);
		expect(categoryAcceptsRecording('video')).toBe(false);
		expect(categoryAcceptsRecording('audio')).toBe(false);
	});
});

describe('checkRecording', () => {
	it('allows an Entry with no Recording in any Category', () => {
		expect(checkRecording({ mediaType: 'image', file: null, maxSize: MAX })).toBeNull();
		expect(checkRecording({ mediaType: 'archive', file: null, maxSize: MAX })).toBeNull();
	});

	it('accepts mp4 and mov in an archive Category', () => {
		for (const type of ['video/mp4', 'video/quicktime']) {
			expect(
				checkRecording({ mediaType: 'archive', file: { type, size: 10 }, maxSize: MAX })
			).toBeNull();
		}
	});

	it('rejects a Recording in a non-archive Category', () => {
		expect(
			checkRecording({ mediaType: 'video', file: { type: 'video/mp4', size: 10 }, maxSize: MAX })
		).toMatch(/archive/i);
	});

	it('rejects formats other than mp4 or mov', () => {
		for (const type of ['video/mpeg', 'video/webm', 'image/png']) {
			expect(
				checkRecording({ mediaType: 'archive', file: { type, size: 10 }, maxSize: MAX })
			).toMatch(/mp4 or mov/i);
		}
	});

	it('rejects a file over the size limit', () => {
		expect(
			checkRecording({
				mediaType: 'archive',
				file: { type: 'video/mp4', size: MAX + 1 },
				maxSize: MAX
			})
		).toMatch(/size/i);
		expect(
			checkRecording({ mediaType: 'archive', file: { type: 'video/mp4', size: MAX }, maxSize: MAX })
		).toBeNull();
	});
});
