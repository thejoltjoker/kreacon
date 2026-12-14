import { db } from '#lib/server/db';
import { and, eq, type SQL } from 'drizzle-orm';
import { adminCheck } from '../utils';
import type { PageServerLoad } from './$types';
import { tickets, users } from '#lib/server/db/schema';
import { count } from 'drizzle-orm/sql/functions';
import type { User } from '#lib/server/db/schema/user';
import { ticketStatus, type TicketStatus } from '#lib/types/ticketStatus';

export const load = (async ({ locals, url }) => {
	adminCheck(locals);
	const page = Number(url.searchParams.get('page') ?? '1');
	const sortBy = url.searchParams.get('sortBy') ?? 'newest';
	const username = url.searchParams.get('username');
	const event = url.searchParams.get('event');
	const statusParam = url.searchParams.get('status');
	const status: TicketStatus | undefined =
		statusParam != null && (ticketStatus as readonly string[]).includes(statusParam)
			? (statusParam as TicketStatus)
			: undefined;
	const perPage = 48;

	let user: User | undefined;
	if (username != null) {
		user = await db.query.users.findFirst({
			where: eq(users.username, username)
		});
	}

	const conditions: SQL[] = [];
	if (username != null && !user) {
		// Unknown username: force empty result rather than silently ignoring the filter
		conditions.push(eq(tickets.userId, '00000000-0000-0000-0000-000000000000'));
	} else if (user) {
		conditions.push(eq(tickets.userId, user.id));
	}
	if (event) {
		conditions.push(eq(tickets.eventId, Number(event)));
	}
	if (status) {
		conditions.push(eq(tickets.status, status));
	}
	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const result = await db.transaction(async (tx) => {
		const ticketRows = await tx.query.tickets.findMany({
			with: {
				user: { columns: { username: true, email: true, id: true } },
				event: { columns: { name: true, id: true } },
				revokedByUser: { columns: { username: true } }
			},
			where: whereClause,
			orderBy: (items, { desc }) => {
				switch (sortBy) {
					default:
						return desc(items.createdAt);
				}
			},
			limit: perPage,
			offset: (page - 1) * perPage
		});

		const [totalCount] = await tx.select({ count: count() }).from(tickets).where(whereClause);

		const allEvents = await tx.query.events.findMany({
			columns: { id: true, name: true },
			orderBy: (items, { asc }) => asc(items.name)
		});

		return { tickets: ticketRows, totalCount, allEvents };
	});

	return {
		tickets: result.tickets,
		events: result.allEvents,
		pagination: {
			page,
			perPage,
			count: result.totalCount.count
		},
		title: { text: 'Tickets', href: '/admin/tickets' }
	};
}) satisfies PageServerLoad;
