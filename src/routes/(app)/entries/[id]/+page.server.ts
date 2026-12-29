import { db } from '#lib/server/db';
import { entries, tickets } from '#lib/server/db/schema';
import { insertReactionSchema } from '#lib/server/db/schema/reaction';
import { fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import votes, { insertVoteSchema } from '#lib/server/db/schema/vote';
import { StatusCodes } from 'http-status-codes';
import { resultsViewer } from '../../../admin/utils';
import { reactToEntry } from '#lib/server/entries/reactToEntry';
import { isAuthenticated, isEmailVerified } from '../../utils';
import { createBackendLogger } from '#lib/server/logger';
import { isBetweenDates } from '#lib/helpers/isBetweenDates';
import { loadVisibleEntryDetail } from '#lib/server/entries/loadEntryDetail';
import { canVote } from '#lib/server/tickets/canVote';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod/v4';
import { presentEntryDetailPage } from '#lib/server/entries/presentEntryDetail';
const ticketSchema = z.object({ id: z.string().min(1).max(255) });
const logger = createBackendLogger('/entries/[id]');
export const load = (async ({ params, locals }) => {
	const { id } = params;
	logger.info(`Loading entry with ID: ${id}`);

	const result = await loadVisibleEntryDetail({
		id,
		viewerId: locals.user?.id,
		logger
	});

	if (!result) {
		logger.warn(`Entry with ID: ${id} not found or not visible`);
	}

	return {
		...presentEntryDetailPage(result, locals.user, resultsViewer(locals)),
		ticketForm: await superValidate(zod4(ticketSchema))
	};
}) satisfies PageServerLoad;

async function isVotingClosed(entryId: string) {
	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, entryId),
		with: { event: { columns: { votingOpenAt: true, votingCloseAt: true } } }
	});
	return (
		entry != null &&
		!isBetweenDates(new Date(), entry.event.votingOpenAt, entry.event.votingCloseAt)
	);
}

async function voteDecision(entryId: string, userId: string) {
	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, entryId),
		columns: { eventId: true },
		with: { event: { columns: { ticketRequired: true } } }
	});
	if (!entry) return null;
	const ticket = await db.query.tickets.findFirst({
		where: and(eq(tickets.userId, userId), eq(tickets.eventId, entry.eventId)),
		columns: { status: true }
	});
	return canVote({ ticketRequired: entry.event.ticketRequired, ticket });
}

export const actions = {
	vote: async ({ params, locals }) => {
		if (!locals.user || !locals.session) {
			logger.warn(`Unauthorized vote attempt on entry ID: ${params.id}`);
			return fail(StatusCodes.UNAUTHORIZED, { error: 'Not signed in' });
		}

		if (!isEmailVerified(locals)) {
			logger.warn(`Unverified user ${locals.user.id} attempted to vote on entry ID: ${params.id}`);
			return fail(StatusCodes.FORBIDDEN, { error: 'Email verification required' });
		}

		try {
			const entryId = params.id;
			const userId = locals.user.id;
			logger.info(`User ${userId} attempting to vote on entry ID: ${entryId}`);

			if (await isVotingClosed(entryId)) {
				logger.warn(`Voting closed for entry ID: ${entryId}`);
				return fail(StatusCodes.BAD_REQUEST, { error: 'Voting closed' });
			}

			const decision = await voteDecision(entryId, userId);
			if (decision !== 'allowed') {
				logger.warn(`User ${userId} may not vote on entry ID: ${entryId}: ${decision}`);
				return fail(StatusCodes.FORBIDDEN, {
					error: decision === 'reject_revoked' ? 'Your Ticket was revoked' : 'Voting needs a Ticket'
				});
			}

			const data = insertVoteSchema.parse({
				entryId,
				userId
			});

			await db.insert(votes).values(data).onConflictDoNothing();

			logger.info(`User ${userId} successfully voted on entry ID: ${entryId}`);
			return { success: true };
		} catch (error) {
			logger.error(
				`Failed to insert vote for user ${locals.user.id} on entry ID: ${params.id}`,
				error
			);
			return { success: false, error: 'Failed to save vote' };
		}
	},
	unvote: async ({ params, locals }) => {
		if (!locals.user || !locals.session) {
			logger.warn(`Unauthorized unvote attempt on entry ID: ${params.id}`);
			return fail(StatusCodes.UNAUTHORIZED, { error: 'Not signed in' });
		}

		if (!isEmailVerified(locals)) {
			logger.warn(
				`Unverified user ${locals.user.id} attempted to unvote on entry ID: ${params.id}`
			);
			return fail(StatusCodes.FORBIDDEN, { error: 'Email verification required' });
		}

		try {
			const entryId = params.id;
			const userId = locals.user.id;
			logger.info(`User ${userId} attempting to unvote on entry ID: ${entryId}`);

			if (await isVotingClosed(entryId)) {
				logger.warn(`Voting closed for entry ID: ${entryId}`);
				return fail(StatusCodes.BAD_REQUEST, { error: 'Voting closed' });
			}

			await db.delete(votes).where(and(eq(votes.entryId, entryId), eq(votes.userId, userId)));

			logger.info(`User ${userId} successfully unvoted on entry ID: ${entryId}`);
			return { success: true };
		} catch (error) {
			logger.error(
				`Failed to delete vote for user ${locals.user.id} on entry ID: ${params.id}`,
				error
			);
			return { success: false, error: 'Failed to delete vote' };
		}
	},
	react: async ({ params, locals, request }) => {
		if (!isAuthenticated(locals) || !locals.user) {
			logger.warn(`Unauthorized reaction attempt on entry ID: ${params.id}`);
			return fail(StatusCodes.UNAUTHORIZED, { error: 'Not signed in' });
		}

		if (!isEmailVerified(locals)) {
			logger.warn(`Unverified user ${locals.user.id} attempted to react on entry ID: ${params.id}`);
			return fail(StatusCodes.FORBIDDEN, { error: 'Email verification required' });
		}

		try {
			const formData = await request.formData();
			const entryId = params.id;
			const userId = locals.user.id;
			const value = formData.get('reaction')?.toString();
			logger.info(
				`User ${userId} attempting to react on entry ID: ${entryId} with value: ${value}`
			);

			const data = insertReactionSchema.parse({
				entryId,
				userId,
				value
			});

			const result = await reactToEntry(data);
			if (!result.found) return fail(StatusCodes.NOT_FOUND, { error: 'Entry not found' });

			logger.info(
				`User ${userId} successfully reacted on entry ID: ${entryId} with value: ${value}`
			);
			return { success: true };
		} catch (error) {
			logger.error(
				`Failed to insert reaction for user ${locals.user.id} on entry ID: ${params.id}`,
				error
			);
			return { success: false, error: 'Failed to save reaction' };
		}
	},
	delete: async ({ params, locals }) => {
		if (!isAuthenticated(locals) || !locals.user) {
			logger.warn(`Unauthorized delete attempt on entry ID: ${params.id}`);
			return fail(StatusCodes.UNAUTHORIZED, { error: 'Not signed in' });
		}

		if (!isEmailVerified(locals)) {
			logger.warn(`Unverified user ${locals.user.id} attempted to delete entry ID: ${params.id}`);
			return fail(StatusCodes.FORBIDDEN, { error: 'Email verification required' });
		}

		logger.info(`User ${locals.user.id} attempting to delete entry ID: ${params.id}`);

		const entryId = params.id;
		const userId = locals.user.id;

		try {
			const entry = await db.query.entries.findFirst({
				where: eq(entries.id, entryId),
				with: {
					user: true
				}
			});

			if (entry == null) {
				logger.warn(`Entry with ID: ${entryId} not found`);
				return fail(StatusCodes.NOT_FOUND, { error: 'Entry not found' });
			}

			if (entry?.userId !== userId) {
				logger.warn(`Unauthorized delete attempt on entry ID: ${params.id}`);
				return fail(StatusCodes.UNAUTHORIZED, { error: 'Not signed in' });
			}

			await db.delete(entries).where(eq(entries.id, entryId));

			logger.info(`User ${userId} successfully deleted entry ID: ${entryId}`);
		} catch (error) {
			logger.error(`Failed to delete entry ID: ${params.id}`, error);
			return { success: false, error: 'Failed to delete entry' };
		}
		return redirect(StatusCodes.SEE_OTHER, '/entries');
	}
};
