import { db } from '#lib/server/db';
import { entries, tickets } from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { canVote } from './canVote';

export async function loadVoteDecisionForEvent({
	eventId,
	ticketRequired,
	userId
}: {
	eventId: number;
	ticketRequired: boolean;
	userId: string;
}) {
	const ticket = await db.query.tickets.findFirst({
		where: and(eq(tickets.userId, userId), eq(tickets.eventId, eventId)),
		columns: { status: true }
	});
	return canVote({ ticketRequired, ticket });
}

/** The one place a Vote's Ticket rule is looked up; null when the Entry does not exist. */
export async function loadVoteDecisionForEntry(entryId: string, userId: string) {
	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, entryId),
		columns: { eventId: true },
		with: { event: { columns: { ticketRequired: true } } }
	});
	if (!entry) return null;
	return loadVoteDecisionForEvent({
		eventId: entry.eventId,
		ticketRequired: entry.event.ticketRequired,
		userId
	});
}
