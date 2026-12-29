import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import db from '#lib/server/db';
import type { LiveReaction } from '#lib/screening/reactionQueue';
import { sseResponse } from '#lib/server/live/sse';
import { getReactionRelay } from '#lib/server/live/reactionRelay';
import { adminCheck } from '../../../../utils';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals, request }) => {
	adminCheck(locals);
	const eventId = Number(params.id);
	const event = Number.isInteger(eventId)
		? await db.query.events.findFirst({
				columns: { slug: true },
				where: (table, { eq }) => eq(table.id, eventId)
			})
		: undefined;
	if (event == null) return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });

	const relay = getReactionRelay();
	return sseResponse<LiveReaction | null>({
		initial: null,
		subscribe: (listener) => relay.subscribe(event.slug, listener),
		signal: request.signal
	});
};
