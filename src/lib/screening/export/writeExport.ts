import type { ScreeningItem } from '../buildScreeningPlan';
import type { ScreeningTrack } from '../musicTracks';
import type { EntryFiles } from '../snapshot/snapshotManifest';
import type { SnapshotStorage } from '../snapshot/snapshotStorage';
import { buildExportLayout, type CardSpec } from './exportLayout';
import { writeFcpxml } from './fcpxml';
import { writeReadme } from './readme';
import { writeRunSheet } from './runSheet';

export type ExportDirectory = {
	getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<ExportDirectory>;
	getFileHandle(
		name: string,
		options?: { create?: boolean }
	): Promise<{
		createWritable(): Promise<{
			write(data: Blob | string): Promise<void>;
			close(): Promise<void>;
		}>;
	}>;
};

export type ExportRequest = {
	eventSlug: string;
	eventName: string;
	plan: ScreeningItem[];
	files: Record<string, EntryFiles>;
	music: ScreeningTrack[];
	storage: Pick<SnapshotStorage, 'get'>;
	directory: ExportDirectory;
	renderCard: (card: CardSpec) => Promise<Blob>;
	measureDuration: (blob: Blob) => Promise<number | null>;
	transitions: boolean;
	onProgress?: (done: number, total: number) => void;
};

function measuredKeys(request: ExportRequest) {
	const keys = request.music.map((track) => `music/${track.fileId}`);
	for (const item of request.plan) {
		if (item.kind !== 'entry' || item.duration.rule !== 'media') continue;
		keys.push(`entry/${item.entryId}/${item.mediaType === 'archive' ? 'recording' : 'media'}`);
	}
	return keys;
}

async function writeFile(directory: ExportDirectory, path: string, data: Blob | string) {
	const parts = path.split('/');
	const name = parts.pop() as string;
	let folder = directory;
	for (const part of parts) folder = await folder.getDirectoryHandle(part, { create: true });
	const writable = await (await folder.getFileHandle(name, { create: true })).createWritable();
	await writable.write(data);
	await writable.close();
}

export async function writeExport(request: ExportRequest) {
	const durationsMs: Record<string, number> = {};
	for (const key of measuredKeys(request)) {
		const stored = await request.storage.get(key);
		const ms = stored ? await request.measureDuration(stored.blob) : null;
		if (ms != null) durationsMs[key] = ms;
	}

	const layout = buildExportLayout({
		eventSlug: request.eventSlug,
		eventName: request.eventName,
		plan: request.plan,
		files: request.files,
		music: request.music,
		durationsMs
	});
	const root = await request.directory.getDirectoryHandle(layout.folderName, { create: true });

	const total = layout.files.length + 3;
	let done = 0;
	const step = () => request.onProgress?.(++done, total);
	for (const file of layout.files) {
		if (file.source.type === 'card') {
			await writeFile(root, file.path, await request.renderCard(file.source.card));
		} else {
			const stored = await request.storage.get(file.source.key);
			if (stored == null) throw new Error(`${file.source.key} is missing from the snapshot`);
			await writeFile(root, file.path, stored.blob);
		}
		step();
	}
	await writeFile(
		root,
		'timeline.fcpxml',
		writeFcpxml(layout, { transitions: request.transitions })
	);
	step();
	await writeFile(root, 'run-sheet.txt', writeRunSheet(layout));
	step();
	await writeFile(root, 'README.txt', writeReadme(layout));
	step();
	return layout;
}
