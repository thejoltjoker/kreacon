import type { MediaType } from '#lib/types/mediaTypes';

const MB = 1024 * 1024;

/** Largest Media file an Entry may upload, matching the limit stated in the event rules. */
export const MAX_VIDEO_MEDIA_SIZE = 512 * MB;

/** Size limit for an Entry's Media file. Videos get a larger cap than images and audio. */
export function maxMediaSize(mediaType: MediaType, defaultMax: number): number {
	return mediaType === 'video' ? Math.max(MAX_VIDEO_MEDIA_SIZE, defaultMax) : defaultMax;
}
