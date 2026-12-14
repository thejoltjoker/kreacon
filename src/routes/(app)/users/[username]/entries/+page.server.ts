import db from '#lib/server/db';
import { users } from '#lib/server/db/schema/user';
import { and, eq, count } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { entries } from '#lib/server/db/schema';
import { sql } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { entryListVisibility } from '#lib/server/entryVisibility';

export const load = (async ({ params, url, locals }) => {
	const username = params.username;
	const sortBy = url.searchParams.get('sortBy') ?? 'newest';
	const page = Number(url.searchParams.get('page') ?? '1');
	const perPage = 8;

	const user = await db.query.users.findFirst({
		where: eq(users.username, username),
		with: { avatar: { columns: { url: true } } }
	});

	if (!user) {
		throw error(StatusCodes.NOT_FOUND, 'User not found');
	}

	const viewerId = locals.user?.id === user.id ? user.id : undefined;
	// Non-owners: only publicly visible Entries for this user.
	// Owners: all of their own Entries (entryListVisibility with viewerId === owner).
	const visibility = and(
		eq(entries.userId, user.id),
		viewerId != null
			? undefined
			: entryListVisibility(undefined, {
					userId: entries.userId,
					eventId: entries.eventId,
					status: entries.status
				})
	);

	const result = await db.transaction(async (tx) => {
		const entriesResult = await tx.query.entries.findMany({
			where: visibility,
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
			orderBy: (items, { asc, desc }) => {
				switch (sortBy) {
					case 'oldest':
						return asc(items.createdAt);
					case 'newest':
						return desc(items.createdAt);
					case 'random':
						return sql`random()`;
					default:
						return desc(items.createdAt);
				}
			},
			limit: perPage,
			offset: (page - 1) * perPage
		});

		const [totalCount] = await tx.select({ count: count() }).from(entries).where(visibility);

		return { entries: entriesResult, totalCount };
	});

	return {
		entries: result.entries,
		count: result.totalCount.count,
		perPage
	};
}) satisfies PageServerLoad;
