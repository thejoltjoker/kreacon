import { json } from '@sveltejs/kit';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) =>
	json(getOnAirStore().get(params.slug), { headers: { 'cache-control': 'no-store' } });
