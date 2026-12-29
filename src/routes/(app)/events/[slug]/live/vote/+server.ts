import { db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import votes from '#lib/server/db/schema/vote';
import { loadVoteDecisionForEntry } from '#lib/server/tickets/loadVoteDecision';
import { voteRejectionMessage } from '#lib/server/tickets/canVote';
import { isVotingClosed } from '#lib/server/votes/isVotingClosed';
import { error, json } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod/v4';
import { isAuthenticated, isEmailVerified } from '../../../../utils';
import type { RequestHandler } from './$types';

const bodySchema = z.object({ entryId: z.string().min(1), voted: z.boolean() });

export const POST: RequestHandler = async ({ params, locals, request }) => {
	if (!isAuthenticated(locals) || !locals.user) {
		throw error(StatusCodes.UNAUTHORIZED, 'Not signed in');
	}
	if (!isEmailVerified(locals)) {
		throw error(StatusCodes.FORBIDDEN, 'Email verification required');
	}
	const body = bodySchema.safeParse(await request.json().catch(() => null));
	if (!body.success) throw error(StatusCodes.BAD_REQUEST, 'Invalid request');
	const { entryId, voted } = body.data;
	const userId = locals.user.id;

	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, entryId),
		columns: { id: true },
		with: { event: { columns: { slug: true } } }
	});
	if (entry?.event.slug !== params.slug) throw error(StatusCodes.NOT_FOUND, 'Entry not found');

	if (await isVotingClosed(entryId)) throw error(StatusCodes.BAD_REQUEST, 'Voting closed');

	if (!voted) {
		await db.delete(votes).where(and(eq(votes.entryId, entryId), eq(votes.userId, userId)));
		return json({ voted: false });
	}

	const decision = await loadVoteDecisionForEntry(entryId, userId);
	if (decision !== 'allowed') {
		throw error(StatusCodes.FORBIDDEN, voteRejectionMessage(decision));
	}
	await db.insert(votes).values({ entryId, userId }).onConflictDoNothing();
	return json({ voted: true });
};
