import { and, eq, exists, or, sql, type Column, type SQL } from 'drizzle-orm';
import db from '#lib/server/db';
import { tickets } from './db/schema';

type EntryCol = Column | SQL;

function ownerHasActiveTicket(userIdColumn: EntryCol, eventIdColumn: EntryCol) {
	return exists(
		db
			.select({ id: tickets.id })
			.from(tickets)
			.where(
				and(
					sql`${tickets.userId} = ${userIdColumn}`,
					sql`${tickets.eventId} = ${eventIdColumn}`,
					eq(tickets.status, 'active')
				)
			)
	);
}

export function publiclyVisibleEntry(
	userIdColumn: EntryCol,
	eventIdColumn: EntryCol,
	statusColumn: EntryCol
) {
	return and(eq(statusColumn, 'published'), ownerHasActiveTicket(userIdColumn, eventIdColumn));
}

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
