import type { MediaType } from '#lib/types/mediaTypes';

const RECORDING_MIME_TYPES = ['video/mp4', 'video/quicktime'] as const;
export const RECORDING_NUDGE =
	"Add a Recording so your Entry plays in the Screening. Without one it's shown live at the end, if time allows.";

export const categoryAcceptsRecording = (mediaType: MediaType | undefined) =>
	mediaType === 'archive';

export function checkRecording(opts: {
	mediaType: MediaType | undefined;
	file: { type: string; size: number } | null;
	maxSize: number;
}): string | null {
	const { mediaType, file, maxSize } = opts;
	if (file == null) return null;
	if (!categoryAcceptsRecording(mediaType)) {
		return 'Only archive Categories accept a Recording';
	}
	if (!(RECORDING_MIME_TYPES as readonly string[]).includes(file.type.toLowerCase())) {
		return 'A Recording must be an mp4 or mov video';
	}
	if (file.size > maxSize) {
		return 'The Recording exceeds the maximum file size';
	}
	return null;
}
