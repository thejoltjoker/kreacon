import { error, json } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { parseOnAirState } from '#lib/screening/onAir';
import db from '#lib/server/db';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import { adminCheck } from '../../../../utils';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, locals, request }) => {
	adminCheck(locals);
	const eventId = Number(params.id);
	const event = Number.isInteger(eventId)
		? await db.query.events.findFirst({
				columns: { slug: true },
				where: (table, { eq }) => eq(table.id, eventId)
			})
		: undefined;
	if (event == null) return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });

	const state = parseOnAirState(await request.json().catch(() => null));
	if (state == null) return error(StatusCodes.BAD_REQUEST, { message: 'Invalid on-air state' });

	getOnAirStore().report(event.slug, state);
	return json({ ok: true });
};
