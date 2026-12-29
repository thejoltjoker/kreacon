import type { MediaType } from '#lib/types/mediaTypes';

export const AUDIO_STAND_IN_URL = '/images/audio-stand-in.png';

export function isPreviewRequired(mediaType: MediaType): boolean {
	return mediaType !== 'audio';
}

export function isPreviewMissing(previewId: string | undefined, mediaType: MediaType): boolean {
	return previewId == null && isPreviewRequired(mediaType);
}

export function previewUrlOrStandIn(entry: { preview?: { url: string } | null }): string {
	return entry.preview?.url ?? AUDIO_STAND_IN_URL;
}
