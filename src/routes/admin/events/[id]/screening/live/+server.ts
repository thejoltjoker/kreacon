import { error, json } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { parseOnAirState } from '#lib/screening/onAir';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import { findAdminEventSlug } from '../../../../utils';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, locals, request }) => {
	const slug = await findAdminEventSlug(locals, params.id);

	const state = parseOnAirState(await request.json().catch(() => null));
	if (state == null) return error(StatusCodes.BAD_REQUEST, { message: 'Invalid on-air state' });

	getOnAirStore().report(slug, state);
	return json({ ok: true });
};
