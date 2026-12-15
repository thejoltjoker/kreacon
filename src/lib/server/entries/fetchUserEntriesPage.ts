import type { db as Db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import { entrySortOrder } from '#lib/server/entries/entrySort';
import { userEntriesVisibility } from '#lib/server/entries/userEntriesQuery';
import { count, type SQL } from 'drizzle-orm';

type Tx = Pick<typeof Db, 'query' | 'select'>;

export async function fetchUserEntriesPage(
	tx: Tx,
	opts: {
		visibility: SQL | undefined;
		sortBy: string;
		perPage: number;
		page: number;
	}
) {
	const entriesResult = await tx.query.entries.findMany({
		where: opts.visibility,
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

	const [totalCount] = await tx.select({ count: count() }).from(entries).where(opts.visibility);

	return { entries: entriesResult, totalCount };
}

export function buildUserEntriesVisibility(ownerUserId: string, viewerId: string | undefined) {
	return userEntriesVisibility({
		ownerUserId,
		viewerIsOwner: viewerId === ownerUserId
	});
}
