import { error, json } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { insertReactionSchema } from '#lib/server/db/schema/reaction';
import { reactToEntry } from '#lib/server/entries/reactToEntry';
import { isAuthenticated, isEmailVerified } from '../../../../utils';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
	if (!isAuthenticated(locals) || !locals.user) {
		return error(StatusCodes.UNAUTHORIZED, { message: 'Not signed in' });
	}
	if (!isEmailVerified(locals)) {
		return error(StatusCodes.FORBIDDEN, { message: 'Email verification required' });
	}

	const body = await request.json().catch(() => null);
	const parsed = insertReactionSchema.pick({ entryId: true, value: true }).safeParse(body ?? {});
	if (!parsed.success) return error(StatusCodes.BAD_REQUEST, { message: 'Invalid Reaction' });

	const result = await reactToEntry({ userId: locals.user.id, ...parsed.data });
	if (!result.found) return error(StatusCodes.NOT_FOUND, { message: 'Entry not found' });
	return json({ ok: true, saved: result.saved, forwarded: result.forwarded });
};
