import { PUBLIC_MAX_UPLOAD_SIZE } from '$app/env/public';
import { eq } from 'drizzle-orm';
import { checkMusicTrack, moveTrack, removeTrack } from '#lib/screening/musicTracks';
import { azureUploadBlob, deleteBlobFromUrl } from '#lib/server/azure/storage';
import type { db as Db } from '#lib/server/db';
import { files, screenings } from '#lib/server/db/schema';
import { loadScreeningSetup } from './loadScreeningSetup';

export const MAX_TRACK_SIZE = Number(PUBLIC_MAX_UPLOAD_SIZE) || 10 * 1024 * 1024;

async function currentTrackIds(tx: typeof Db, eventId: number) {
	const screening = await tx.query.screenings.findFirst({
		columns: { musicFileIds: true },
		where: (table, { eq }) => eq(table.eventId, eventId)
	});
	return screening?.musicFileIds ?? [];
}

async function writeTrackIds(tx: typeof Db, eventId: number, musicFileIds: string[]) {
	const setup = await loadScreeningSetup(tx, eventId);
	if (setup == null) return false;
	await tx
		.insert(screenings)
		.values({ eventId, ...setup.settings, musicFileIds })
		.onConflictDoUpdate({ target: screenings.eventId, set: { musicFileIds } });
	return true;
}

type AddTrackResult = { ok: true } | { ok: false; message: string };

export async function addScreeningTrack(
	tx: typeof Db,
	eventId: number,
	file: File
): Promise<AddTrackResult> {
	const message = checkMusicTrack(file, MAX_TRACK_SIZE);
	if (message != null) return { ok: false, message };
	const fileId = crypto.randomUUID();
	const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
	const url = await azureUploadBlob(
		`${fileId}${extension}`,
		await file.arrayBuffer(),
		file.type,
		'screening-music',
		undefined,
		MAX_TRACK_SIZE
	);
	await tx.insert(files).values({
		id: fileId,
		name: file.name,
		type: file.type,
		url,
		size: file.size
	});
	const written = await writeTrackIds(tx, eventId, [
		...(await currentTrackIds(tx, eventId)),
		fileId
	]);
	if (!written) return { ok: false, message: 'Event not found' };
	return { ok: true };
}

export async function moveScreeningTrack(
	tx: typeof Db,
	eventId: number,
	fileId: string,
	offset: -1 | 1
) {
	const ids = await currentTrackIds(tx, eventId);
	await writeTrackIds(tx, eventId, moveTrack(ids, fileId, offset));
}

export async function removeScreeningTrack(tx: typeof Db, eventId: number, fileId: string) {
	const ids = await currentTrackIds(tx, eventId);
	if (!ids.includes(fileId)) return;
	await writeTrackIds(tx, eventId, removeTrack(ids, fileId));
	const [file] = await tx.delete(files).where(eq(files.id, fileId)).returning({ url: files.url });
	if (file != null) await deleteBlobFromUrl(file.url);
}
