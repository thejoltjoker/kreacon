import { describe, expect, it } from 'vitest';
import { getExtensionsForMedia, isAllowedMimeType, isAllowedMimeTypeForMedia } from './mediaTypes';
import { mimeFromMediaType } from './mimeFromMediaType';

describe('upload formats the Screening can play', () => {
	it('rejects bmp images', () => {
		expect(isAllowedMimeTypeForMedia('image/bmp', 'image')).toBe(false);
		expect(isAllowedMimeType('image/bmp')).toBe(false);
		expect(getExtensionsForMedia('image')).not.toContain('bmp');
		expect(mimeFromMediaType('image')).not.toContain('bmp');
	});

	it('rejects mpg/mpeg video', () => {
		expect(isAllowedMimeTypeForMedia('video/mpeg', 'video')).toBe(false);
		expect(isAllowedMimeType('video/mpeg')).toBe(false);
		expect(getExtensionsForMedia('video')).toEqual(['mp4', 'mov']);
		expect(mimeFromMediaType('video')).not.toContain('mpeg');
	});

	it.each([
		['image/png', 'image'],
		['image/jpeg', 'image'],
		['image/webp', 'image'],
		['image/gif', 'image'],
		['video/mp4', 'video'],
		['video/quicktime', 'video'],
		['audio/mpeg', 'audio'],
		['audio/wav', 'audio']
	] as const)('still accepts %s', (mime, media) => {
		expect(isAllowedMimeTypeForMedia(mime, media)).toBe(true);
	});
});
