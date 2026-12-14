import { and, eq, or, sql, type Column, type SQL } from 'drizzle-orm';

type EntryCol = Column | SQL;

/**
 * Correlated EXISTS: owner has an active Ticket for the Entry's Event.
 * Pass column refs from the outer entries query (plain table or relational callback `table`).
 */
function ownerHasActiveTicket(userIdColumn: EntryCol, eventIdColumn: EntryCol) {
	return sql`exists (
		select 1 from ticket
		where ticket.user_id = ${userIdColumn}
			and ticket.event_id = ${eventIdColumn}
			and ticket.status = 'active'
	)`;
}

/** Published + owner has active Ticket. */
export function publiclyVisibleEntry(
	userIdColumn: EntryCol,
	eventIdColumn: EntryCol,
	statusColumn: EntryCol
) {
	return and(eq(statusColumn, 'published'), ownerHasActiveTicket(userIdColumn, eventIdColumn));
}

/**
 * Gallery / listing visibility for a viewer.
 * Logged-in owners always see their own Entries; everyone else sees only publicly visible ones.
 */
export function entryListVisibility(
	viewerId: string | undefined,
	cols: { userId: EntryCol; eventId: EntryCol; status: EntryCol }
) {
	const publicVis = publiclyVisibleEntry(cols.userId, cols.eventId, cols.status);
	if (viewerId != null) {
		return or(eq(cols.userId, viewerId), publicVis);
	}
	return publicVis;
}
