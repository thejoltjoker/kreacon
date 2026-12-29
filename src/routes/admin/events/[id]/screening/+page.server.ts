import { error, fail } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { parseScreeningForm } from '#lib/schemas/screeningSchema';
import db from '#lib/server/db';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
import {
	addScreeningTrack,
	moveScreeningTrack,
	removeScreeningTrack
} from '#lib/server/screening/screeningMusic';
import { saveScreening } from '#lib/server/screening/saveScreening';
import { adminCheck } from '../../../utils';
import type { Actions, PageServerLoad } from './$types';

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
	return { ...setup, title: { text: 'Events', href: '/admin/events' } };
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
		const file = (await request.formData()).get('track');
		if (!(file instanceof File) || file.size === 0) {
			return fail(StatusCodes.BAD_REQUEST, { message: 'Choose a music track to upload' });
		}
		const result = await addScreeningTrack(db, eventId, file);
		if (!result.ok) return fail(StatusCodes.BAD_REQUEST, { message: result.message });
		return { uploaded: true };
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
