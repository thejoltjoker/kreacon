import { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
import { db } from '#lib/server/db';
import { users } from '#lib/server/db/schema';
import { loadIssueTicketOptions } from '#lib/server/tickets/loadIssueTicketOptions';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { count } from 'drizzle-orm/sql/functions';
import { superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { adminCheck } from '../utils';
import type { PageServerLoad } from './$types';

export const load = (async ({ locals, url }) => {
	adminCheck(locals);
	const page = Number(url.searchParams.get('page') ?? '1');
	const sortBy = url.searchParams.get('sortBy') ?? 'username_asc';
	const perPage = 30;

	const issueForm = await superValidate<Infer<typeof issueTicketSchema>, SuperFormMessage>(
		zod4(issueTicketSchema),
		{ id: 'issueForm' }
	);

	const queryResult = await db.transaction(async (tx) => {
		const usersResult = await tx.query.users.findMany({
			orderBy: (items, { asc, desc }) => {
				switch (sortBy) {
					case 'username_asc':
						return asc(items.username);
					case 'username_desc':
						return desc(items.username);
					case 'role_asc':
						return asc(items.role);
					case 'role_desc':
						return desc(items.role);
					case 'createdAt_asc':
						return asc(items.createdAt);
					case 'createdAt_desc':
						return desc(items.createdAt);
					default:
						return asc(items.username);
				}
			},
			with: {
				avatar: { columns: { url: true } },
				tickets: { columns: { id: true } },
				entries: { columns: { id: true } }
			},
			limit: perPage,
			offset: (page - 1) * perPage
		});

		const [totalCount] = await tx.select({ count: count() }).from(users);
		const { allEvents, issueUsers } = await loadIssueTicketOptions(tx);

		return { users: usersResult, totalCount, allEvents, issueUsers };
	});

	return {
		users: queryResult.users,
		events: queryResult.allEvents,
		issueUsers: queryResult.issueUsers,
		issueForm,
		pagination: {
			page,
			perPage,
			count: queryResult.totalCount.count
		},
		title: { text: 'Users', href: '/admin/users' }
	};
}) satisfies PageServerLoad;
