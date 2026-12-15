import type { db } from '#lib/server/db';
import { users } from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

type QueryClient = Pick<typeof db, 'query'>;

/** Events + active Users (with Ticket rows) for the admin Issue Ticket dialog. */
export async function loadIssueTicketOptions(tx: QueryClient) {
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

	return { allEvents, issueUsers };
}
