import { PUBLIC_MAX_UPLOAD_SIZE } from '$app/env/public';
import { checkRecording } from '#lib/entries/recording';
import db from '#lib/server/db';
import { files } from '#lib/server/db/schema';
import type { MediaType } from '#lib/types/mediaTypes';
import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { eq } from 'drizzle-orm';

const MAX_RECORDING_SIZE = Number(PUBLIC_MAX_UPLOAD_SIZE) || 10 * 1024 * 1024;
const MISSING_FILE = { type: '', size: 0 };

export async function assertValidRecording(
	recordingId: string | undefined,
	mediaType: MediaType | undefined
) {
	if (recordingId == null) return;
	const file = await db.query.files.findFirst({
		where: eq(files.id, recordingId),
		columns: { type: true, size: true }
	});
	const message = checkRecording({
		mediaType,
		file: file ?? MISSING_FILE,
		maxSize: MAX_RECORDING_SIZE
	});
	if (message != null) error(StatusCodes.BAD_REQUEST, { message });
}
