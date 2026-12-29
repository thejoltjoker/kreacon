import type { LiveReaction } from '#lib/screening/reactionQueue';
import { sseResponse } from '#lib/server/live/sse';
import { getReactionRelay } from '#lib/server/live/reactionRelay';
import { findAdminEventSlug } from '../../../../utils';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals, request }) => {
	const slug = await findAdminEventSlug(locals, params.id);

	const relay = getReactionRelay();
	return sseResponse<LiveReaction | null>({
		initial: null,
		subscribe: (listener) => relay.subscribe(slug, listener),
		signal: request.signal
	});
};
