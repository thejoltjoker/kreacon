import type { db as Db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import { entrySortOrder } from '#lib/server/entries/entrySort';
import { entryListVisibility } from '#lib/server/entryVisibility';
import { and, count, eq } from 'drizzle-orm';

type Tx = Pick<typeof Db, 'query' | 'select'>;

export async function fetchUserEntriesPage(
	tx: Tx,
	opts: {
		ownerUserId: string;
		viewerIsOwner: boolean;
		sortBy: string;
		perPage: number;
		page: number;
	}
) {
	// Relational findMany must bind visibility columns via the `table` callback so
	// EXISTS subqueries use the query alias (`entries`), not schema name (`entry`).
	const entriesResult = await tx.query.entries.findMany({
		where: (table) =>
			and(
				eq(table.userId, opts.ownerUserId),
				opts.viewerIsOwner
					? undefined
					: entryListVisibility(undefined, {
							userId: table.userId,
							eventId: table.eventId,
							status: table.status
						})
			),
		with: {
			media: true,
			category: true,
			preview: true,
			ticket: { columns: { status: true } },
			user: {
				with: { avatar: { columns: { url: true } } },
				columns: {
					username: true
				}
			}
		},
		orderBy: (items, helpers) => entrySortOrder(opts.sortBy, items, helpers),
		limit: opts.perPage,
		offset: (opts.page - 1) * opts.perPage
	});

	const countVisibility = and(
		eq(entries.userId, opts.ownerUserId),
		opts.viewerIsOwner
			? undefined
			: entryListVisibility(undefined, {
					userId: entries.userId,
					eventId: entries.eventId,
					status: entries.status
				})
	);

	const [totalCount] = await tx.select({ count: count() }).from(entries).where(countVisibility);

	return { entries: entriesResult, totalCount };
}
