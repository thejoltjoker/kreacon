import type { ExportDirectory } from './writeExport';

export function canPickDirectory() {
	return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

export async function pickExportDirectory(): Promise<ExportDirectory | null> {
	const picker = (
		window as unknown as {
			showDirectoryPicker: (options: { mode: 'readwrite' }) => Promise<ExportDirectory>;
		}
	).showDirectoryPicker;
	try {
		return await picker.call(window, { mode: 'readwrite' });
	} catch (error) {
		if (error instanceof DOMException && error.name === 'AbortError') return null;
		throw error;
	}
}

export function measureMediaDuration(blob: Blob): Promise<number | null> {
	const kind = blob.type.split('/')[0];
	if (kind !== 'video' && kind !== 'audio') return Promise.resolve(null);
	const url = URL.createObjectURL(blob);
	const media = document.createElement(kind);
	media.preload = 'metadata';
	return new Promise((resolve) => {
		const finish = (ms: number | null) => {
			URL.revokeObjectURL(url);
			resolve(ms);
		};
		media.onloadedmetadata = () =>
			finish(Number.isFinite(media.duration) ? Math.round(media.duration * 1000) : null);
		media.onerror = () => finish(null);
		media.src = url;
	});
}
