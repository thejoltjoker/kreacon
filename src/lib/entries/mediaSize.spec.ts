import { describe, expect, it } from 'vitest';
import { MAX_VIDEO_MEDIA_SIZE, maxMediaSize } from './mediaSize';

const DEFAULT = 10 * 1024 * 1024;

describe('maxMediaSize', () => {
	it('allows 512 MB for video Media', () => {
		expect(maxMediaSize('video', DEFAULT)).toBe(512 * 1024 * 1024);
	});

	it.each(['image', 'audio', 'archive'] as const)('keeps the default for %s', (type) => {
		expect(maxMediaSize(type, DEFAULT)).toBe(DEFAULT);
	});

	it('never lowers a default that is already larger than the video cap', () => {
		expect(maxMediaSize('video', MAX_VIDEO_MEDIA_SIZE * 2)).toBe(MAX_VIDEO_MEDIA_SIZE * 2);
	});
});
