import { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
import { db } from '#lib/server/db';
import { events, tickets, users } from '#lib/server/db/schema';
import type { User } from '#lib/server/db/schema/user';
import { createBackendLogger } from '#lib/server/logger';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { ticketStatus, type TicketStatus } from '#lib/types/ticketStatus';
import { fail } from '@sveltejs/kit';
import { and, eq, type SQL } from 'drizzle-orm';
import { count } from 'drizzle-orm/sql/functions';
import { StatusCodes } from 'http-status-codes';
import { message, setError, superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { adminCheck } from '../utils';
import type { Actions, PageServerLoad } from './$types';

const logger = createBackendLogger('admin/tickets');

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

	const unknownUsername = username != null && !user;
	const conditions: SQL[] = [];
	if (user) {
		conditions.push(eq(tickets.userId, user.id));
	}
	if (event) {
		conditions.push(eq(tickets.eventId, Number(event)));
	}
	if (status) {
		conditions.push(eq(tickets.status, status));
	}
	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const issueForm = await superValidate<Infer<typeof issueTicketSchema>, SuperFormMessage>(
		zod4(issueTicketSchema),
		{ id: 'issueForm' }
	);

	const result = await db.transaction(async (tx) => {
		const allEvents = await tx.query.events.findMany({
			columns: { id: true, name: true },
			orderBy: (items, { asc: orderAsc }) => orderAsc(items.name)
		});

		const issueUsers = await tx.query.users.findMany({
			where: eq(users.status, 'active'),
			columns: { id: true, username: true, email: true },
			with: {
				tickets: {
					columns: { eventId: true, status: true }
				}
			},
			orderBy: (items, { asc: orderAsc }) => orderAsc(items.username)
		});

		// Unknown username filter: empty list without a magic UUID predicate
		if (unknownUsername) {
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

		return { tickets: ticketRows, totalCount, allEvents, issueUsers };
	});

	return {
		tickets: result.tickets,
		events: result.allEvents,
		issueUsers: result.issueUsers,
		issueForm,
		pagination: {
			page,
			perPage,
			count: result.totalCount.count
		},
		title: { text: 'Tickets', href: '/admin/tickets' }
	};
}) satisfies PageServerLoad;

export const actions = {
	issue: async ({ request, locals }) => {
		adminCheck(locals);

		const form = await superValidate<Infer<typeof issueTicketSchema>, SuperFormMessage>(
			request,
			zod4(issueTicketSchema),
			{ id: 'issueForm' }
		);

		if (!form.valid) {
			return fail(StatusCodes.BAD_REQUEST, { issueForm: form });
		}

		const { userId, eventId } = form.data;

		const holder = await db.query.users.findFirst({
			where: eq(users.id, userId),
			columns: { id: true, username: true, status: true }
		});

		if (!holder) {
			return setError(form, 'userId', 'User not found');
		}

		if (holder.status === 'banned') {
			return setError(form, 'userId', 'User is banned');
		}

		const event = await db.query.events.findFirst({
			where: eq(events.id, eventId),
			columns: { id: true, name: true }
		});

		if (!event) {
			return setError(form, 'eventId', 'Event not found');
		}

		try {
			await db.transaction(async (tx) => {
				const [existing] = await tx
					.select()
					.from(tickets)
					.where(and(eq(tickets.userId, userId), eq(tickets.eventId, eventId)));

				if (existing?.status === 'active') {
					throw new Error('ACTIVE_HOLDER');
				}

				if (existing) {
					await tx
						.update(tickets)
						.set({ status: 'active', revokedAt: null, revokedBy: null })
						.where(eq(tickets.id, existing.id));
					logger.info('Restored revoked ticket via issue', {
						ticketId: existing.id,
						userId,
						eventId
					});
					return;
				}

				await tx.insert(tickets).values({ userId, eventId });
				logger.info('Issued new ticket', { userId, eventId });
			});
		} catch (error) {
			if (error instanceof Error && error.message === 'ACTIVE_HOLDER') {
				return setError(form, 'userId', 'User already holds an active ticket for this event');
			}
			logger.error('Failed to issue ticket', { error, userId, eventId });
			return message(form, { status: 'error', text: 'Failed to issue ticket' });
		}

		return message(form, {
			status: 'success',
			text: `Ticket issued to ${holder.username}`
		});
	}
} satisfies Actions;
