import type { MediaType } from '#lib/types/mediaTypes';

const MB = 1024 * 1024;

export const MAX_VIDEO_MEDIA_SIZE = 512 * MB;

export function maxMediaSize(mediaType: MediaType, defaultMax: number): number {
	return mediaType === 'video' ? Math.max(MAX_VIDEO_MEDIA_SIZE, defaultMax) : defaultMax;
}
