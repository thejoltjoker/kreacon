import { error, fail } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { parseScreeningForm } from '#lib/schemas/screeningSchema';
import db from '#lib/server/db';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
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
	}
} satisfies Actions;
