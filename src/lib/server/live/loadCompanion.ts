import { isBetweenDates } from '#lib/helpers/isBetweenDates';
import { companionEntriesFromPlan, type VoteTicket } from '#lib/live/companion';
import { buildScreeningPlan } from '#lib/screening/buildScreeningPlan';
import { db } from '#lib/server/db';
import { events } from '#lib/server/db/schema';
import reactions from '#lib/server/db/schema/reaction';
import votes from '#lib/server/db/schema/vote';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
import { loadVoteDecisionForEvent } from '#lib/server/tickets/loadVoteDecision';
import { and, eq, inArray } from 'drizzle-orm';

type Viewer = { id: string; emailVerifiedAt: Date | null } | null | undefined;

const voteTicketOf = (
	decision: Awaited<ReturnType<typeof loadVoteDecisionForEvent>>
): VoteTicket =>
	decision === 'reject_missing' ? 'missing' : decision === 'reject_revoked' ? 'revoked' : 'allowed';

export async function loadCompanion(slug: string, user: Viewer) {
	const event = await db.query.events.findFirst({
		where: eq(events.slug, slug),
		columns: { id: true, name: true, ticketRequired: true, votingOpenAt: true, votingCloseAt: true }
	});
	if (!event) return null;

	const setup = await loadScreeningSetup(db, event.id);
	const plan = setup ? buildScreeningPlan(setup.settings, setup.entries) : [];
	const previewUrls = Object.fromEntries(
		Object.entries(setup?.files ?? {}).map(([id, file]) => [id, file.previewUrl])
	);
	const entries = companionEntriesFromPlan(plan, previewUrls);
	const categoryTotal = new Set(
		plan.flatMap((item) => (item.kind === 'category-card' ? [item.eventCategoryId] : []))
	).size;
	const entryIds = entries.map((entry) => entry.id);

	const [votedRows, reactionRows] =
		user && entryIds.length > 0
			? await Promise.all([
					db
						.select({ entryId: votes.entryId })
						.from(votes)
						.where(and(eq(votes.userId, user.id), inArray(votes.entryId, entryIds))),
					db
						.select({ entryId: reactions.entryId, value: reactions.value })
						.from(reactions)
						.where(and(eq(reactions.userId, user.id), inArray(reactions.entryId, entryIds)))
				])
			: [[], []];
	const voteTicket = user
		? voteTicketOf(
				await loadVoteDecisionForEvent({
					eventId: event.id,
					ticketRequired: event.ticketRequired,
					userId: user.id
				})
			)
		: ('allowed' as const);

	return {
		event: { name: event.name, votingCloseAt: event.votingCloseAt.toISOString() },
		onAir: getOnAirStore().get(slug),
		entries,
		categoryTotal,
		viewer: {
			signedIn: user != null,
			verified: user?.emailVerifiedAt != null,
			voteTicket,
			votingOpen: isBetweenDates(new Date(), event.votingOpenAt, event.votingCloseAt),
			votedEntryIds: votedRows.map((row) => row.entryId),
			reactions: Object.fromEntries(reactionRows.map((row) => [row.entryId, row.value]))
		}
	};
}
