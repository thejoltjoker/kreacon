import { error, fail } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { createMusicTrackSchema, parseScreeningForm } from '#lib/schemas/screeningSchema';
import db from '#lib/server/db';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
import {
	MAX_TRACK_SIZE,
	addScreeningTrack,
	moveScreeningTrack,
	removeScreeningTrack
} from '#lib/server/screening/screeningMusic';
import { saveScreening } from '#lib/server/screening/saveScreening';
import { setError, superValidate, withFiles } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { adminCheck } from '../../../utils';
import type { Actions, PageServerLoad } from './$types';

const musicTrackSchema = createMusicTrackSchema(MAX_TRACK_SIZE);

const toMs = (seconds: number) => Math.round(seconds * 1000);

function eventIdFrom(params: { id: string }) {
	const eventId = Number(params.id);
	if (!Number.isInteger(eventId)) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
	return eventId;
}

export const load = (async ({ params, locals }) => {
	adminCheck(locals);
	const setup = await loadScreeningSetup(db, eventIdFrom(params));
	if (setup == null) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
	const trackForm = await superValidate(zod4(musicTrackSchema));
	return { ...setup, trackForm, title: { text: 'Events', href: '/admin/events' } };
}) satisfies PageServerLoad;

export const actions = {
	save: async ({ request, params, locals }) => {
		adminCheck(locals);
		const eventId = eventIdFrom(params);
		const parsed = parseScreeningForm(await request.formData());
		if (!parsed.success) {
			return fail(StatusCodes.BAD_REQUEST, { message: 'Check the Screening settings' });
		}
		const { categoryCardSeconds, entryCardSeconds, stillSeconds, ...rest } = parsed.data;
		const saved = await saveScreening(db, eventId, {
			...rest,
			categoryCardMs: toMs(categoryCardSeconds),
			entryCardMs: toMs(entryCardSeconds),
			stillMs: toMs(stillSeconds)
		});
		if (!saved) {
			return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
		}
		return { saved: true };
	},
	uploadTrack: async ({ request, params, locals }) => {
		adminCheck(locals);
		const eventId = eventIdFrom(params);
		const trackForm = await superValidate(request, zod4(musicTrackSchema));
		if (!trackForm.valid) return fail(StatusCodes.BAD_REQUEST, withFiles({ trackForm }));
		const result = await addScreeningTrack(db, eventId, trackForm.data.track);
		if (!result.ok) {
			return setError(trackForm, 'track', result.message, { status: StatusCodes.BAD_REQUEST });
		}
		return withFiles({ trackForm, uploaded: true });
	},
	moveTrack: async ({ request, params, locals }) => {
		adminCheck(locals);
		const eventId = eventIdFrom(params);
		const form = await request.formData();
		const fileId = String(form.get('fileId') ?? '');
		const offset = form.get('direction') === 'up' ? -1 : 1;
		await moveScreeningTrack(db, eventId, fileId, offset);
		return { moved: true };
	},
	removeTrack: async ({ request, params, locals }) => {
		adminCheck(locals);
		const eventId = eventIdFrom(params);
		const fileId = String((await request.formData()).get('fileId') ?? '');
		await removeScreeningTrack(db, eventId, fileId);
		return { removed: true };
	}
} satisfies Actions;
