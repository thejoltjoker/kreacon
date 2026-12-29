import { db } from '#lib/server/db';
import { count } from 'drizzle-orm/sql/functions';
import type { PageServerLoad } from './$types';
import entries from '#lib/server/db/schema/entry';
import { and, eq, sql } from 'drizzle-orm';
import { entryListVisibility } from '#lib/server/entryVisibility';
import { loadEntryMarks } from '#lib/server/results/loadEntryMarks';
import { isAdmin } from '../../admin/utils';

// TODO Handling invalid page numbers
// TODO Combining pagination with filtering/sorting

export const load = (async ({ locals, url }) => {
	const page = Number(url.searchParams.get('page') ?? '1');
	const event = url.searchParams.get('event');
	const category = url.searchParams.get('category');
	const sortBy = url.searchParams.get('sortBy') ?? 'newest';
	const pageSize = 30;
	const viewerId = locals.user?.id;

	const queryResult = await db.transaction(async (tx) => {
		// TODO Selectively choose only necessary categoreis
		const result = await tx.query.entries.findMany({
			with: {
				user: {
					with: { avatar: { columns: { url: true } } },
					columns: { id: true, username: true }
				},
				media: true,
				reactions: true,
				category: true,
				preview: { columns: { url: true } },
				ticket: { columns: { status: true } }
			},
			where: (table) =>
				and(
					entryListVisibility(viewerId, {
						userId: table.userId,
						eventId: table.eventId,
						status: table.status
					}),
					event ? eq(table.eventId, Number(event)) : undefined,
					category ? eq(table.categoryId, Number(category)) : undefined
					// TODO Filter out banned users submissions
				),
			orderBy: (items, { asc, desc }) => {
				switch (sortBy) {
					case 'oldest':
						return asc(items.createdAt);
					case 'newest':
						return desc(items.createdAt);
					// TODO Sort by reactions count
					// case 'reactions_asc':
					// 	return asc(count(items.reactions));
					// case 'reactions_desc':
					// 	return desc(count(items.reactions));
					case 'random':
						return sql`random()`;
					default:
						return asc(items.createdAt);
				}
			},
			limit: pageSize,
			offset: (page - 1) * pageSize
		});

		const [totalCount] = await tx
			.select({ count: count() })
			.from(entries)
			.where(
				and(
					entryListVisibility(viewerId, {
						userId: entries.userId,
						eventId: entries.eventId,
						status: entries.status
					}),
					event ? eq(entries.eventId, Number(event)) : undefined,
					category ? eq(entries.categoryId, Number(category)) : undefined
				)
			);

		return { entries: result, totalCount };
	});

	const categories = await db.query.categories.findMany({
		with: { eventCategories: { with: { event: { columns: { name: true, id: true } } } } }
	});
	const events = Array.from(
		new Map(
			categories
				.flatMap((c) => c.eventCategories.map((ctoe) => ctoe.event))
				.map((event) => [event.id, event])
		).values()
	).sort((a, b) => (a.name > b.name ? 1 : -1));
	const marks = await loadEntryMarks(queryResult.entries, { isAdmin: isAdmin(locals) });
	return {
		entries: queryResult.entries,
		marks,
		totalCount: queryResult.totalCount.count,
		categories,
		user: locals.user,
		events
	};
}) satisfies PageServerLoad;
