import { checkRecording } from './recording';

const RECORDING_MAX_WIDTH = 1920;
const RECORDING_MAX_HEIGHT = 1080;

export function checkRecordingDimensions(dimensions: { width: number; height: number }) {
	if (dimensions.width > RECORDING_MAX_WIDTH || dimensions.height > RECORDING_MAX_HEIGHT) {
		return `A Recording can be at most ${RECORDING_MAX_WIDTH}x${RECORDING_MAX_HEIGHT}`;
	}
	return null;
}

function readVideoDimensions(file: File): Promise<{ width: number; height: number }> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const video = document.createElement('video');
		video.preload = 'metadata';
		video.onloadedmetadata = () => {
			resolve({ width: video.videoWidth, height: video.videoHeight });
			URL.revokeObjectURL(url);
		};
		video.onerror = () => {
			reject(new Error('Could not read the video'));
			URL.revokeObjectURL(url);
		};
		video.src = url;
	});
}

async function dimensionsError(file: File) {
	try {
		return checkRecordingDimensions(await readVideoDimensions(file));
	} catch {
		return 'Could not read the Recording';
	}
}

export async function checkRecordingFile(file: File, sniffedType: string, maxSize: number) {
	const formatError = checkRecording({
		mediaType: 'archive',
		file: { type: sniffedType, size: file.size },
		maxSize
	});
	return formatError ?? (await dimensionsError(file));
}
