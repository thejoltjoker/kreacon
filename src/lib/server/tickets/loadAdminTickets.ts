import { db } from '#lib/server/db';
import { tickets, users } from '#lib/server/db/schema';
import type { User } from '#lib/server/db/schema/user';
import { loadIssueTicketOptions } from '#lib/server/tickets/loadIssueTicketOptions';
import {
	buildTicketFilterConditions,
	parseTicketOriginParam,
	parseTicketStatusParam
} from '#lib/server/tickets/ticketFilters';
import type { TicketOrigin } from '#lib/types/ticketOrigin';
import type { TicketStatus } from '#lib/types/ticketStatus';
import { eq } from 'drizzle-orm';
import { count } from 'drizzle-orm/sql/functions';

export async function resolveTicketUsernameFilter(username: string | null): Promise<{
	user: User | undefined;
	unknownUsername: boolean;
}> {
	if (username == null) return { user: undefined, unknownUsername: false };
	const user = await db.query.users.findFirst({
		where: eq(users.username, username)
	});
	return { user, unknownUsername: !user };
}

export async function queryAdminTicketsPage(opts: {
	page: number;
	perPage: number;
	sortBy: string;
	userId?: string;
	eventId?: number;
	status?: TicketStatus;
	origin?: TicketOrigin;
	unknownUsername: boolean;
}) {
	const whereClause = buildTicketFilterConditions({
		userId: opts.userId,
		eventId: opts.eventId,
		status: opts.status,
		origin: opts.origin
	});

	return db.transaction(async (tx) => {
		const { allEvents, issueUsers } = await loadIssueTicketOptions(tx);

		if (opts.unknownUsername) {
			return {
				tickets: [],
				totalCount: { count: 0 },
				allEvents,
				issueUsers
			};
		}

		const ticketRows = await tx.query.tickets.findMany({
			with: {
				user: { columns: { username: true, email: true, id: true } },
				event: { columns: { name: true, id: true } },
				revokedByUser: { columns: { username: true } }
			},
			where: whereClause,
			orderBy: (items, { desc }) => desc(items.createdAt),
			limit: opts.perPage,
			offset: (opts.page - 1) * opts.perPage
		});

		const [totalCount] = await tx.select({ count: count() }).from(tickets).where(whereClause);

		return { tickets: ticketRows, totalCount, allEvents, issueUsers };
	});
}

export function adminTicketsQueryFromUrl(url: URL) {
	return {
		page: Number(url.searchParams.get('page') ?? '1'),
		sortBy: url.searchParams.get('sortBy') ?? 'newest',
		username: url.searchParams.get('username'),
		event: url.searchParams.get('event'),
		status: parseTicketStatusParam(url.searchParams.get('status')),
		origin: parseTicketOriginParam(url.searchParams.get('origin')),
		perPage: 48
	};
}
