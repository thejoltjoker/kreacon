import { sseResponse } from '#lib/server/live/sse';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params, request }) => {
	const store = getOnAirStore();
	return sseResponse({
		initial: store.get(params.slug),
		subscribe: (listener) => store.subscribe(params.slug, listener),
		signal: request.signal
	});
};
