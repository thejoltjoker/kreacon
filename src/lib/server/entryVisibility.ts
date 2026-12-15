import { and, eq, exists, or, sql, type SQLWrapper } from 'drizzle-orm';
import db from '#lib/server/db';
import { tickets } from './db/schema';

function ownerHasActiveTicket(userIdColumn: SQLWrapper, eventIdColumn: SQLWrapper) {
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
	userIdColumn: SQLWrapper,
	eventIdColumn: SQLWrapper,
	statusColumn: SQLWrapper
) {
	return and(
		sql`${statusColumn} = ${'published'}`,
		ownerHasActiveTicket(userIdColumn, eventIdColumn)
	);
}

export function entryListVisibility(
	viewerId: string | undefined,
	cols: { userId: SQLWrapper; eventId: SQLWrapper; status: SQLWrapper }
) {
	const publicVis = publiclyVisibleEntry(cols.userId, cols.eventId, cols.status);
	if (viewerId != null) {
		return or(sql`${cols.userId} = ${viewerId}`, publicVis);
	}
	return publicVis;
}
