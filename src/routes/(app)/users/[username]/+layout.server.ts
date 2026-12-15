import db from '#lib/server/db';
import users from '#lib/server/db/schema/user';
import { count, desc, eq } from 'drizzle-orm';
import type { LayoutServerLoad } from './$types';
import entries from '#lib/server/db/schema/entry';
import { StatusCodes } from 'http-status-codes';
import { error } from '@sveltejs/kit';
import { profileEntriesWhere } from '#lib/server/entries/profileVisibility';
import { activeTicket } from '#lib/server/tickets';

export const load = (async ({ params, locals }) => {
	const result = await db.transaction(async (tx) => {
		const user = await tx.query.users.findFirst({
			where: eq(users.username, params.username),
			columns: {
				username: true,
				id: true,
				createdAt: true
			},
			with: {
				avatar: { columns: { url: true } },
				tickets: {
					columns: {
						eventId: true
					},
					where: activeTicket
				}
			}
		});

		if (!user) {
			throw error(StatusCodes.NOT_FOUND, 'User not found');
		}

		const isOwner = locals.user?.id === user.id;
		const visibility = profileEntriesWhere(
			isOwner,
			eq(entries.userId, user.id),
			entries.userId,
			entries.eventId,
			entries.status
		);

		const entriesResult = await tx.query.entries.findMany({
			where: visibility,
			orderBy: desc(entries.createdAt),
			with: {
				media: true,
				ticket: { columns: { status: true } }
			}
		});

		const [visibleCount] = await tx.select({ count: count() }).from(entries).where(visibility);

		return {
			profileUser: {
				username: user.username,
				avatar: user.avatar,
				entryCount: Number(visibleCount.count),
				ticketCount: user.tickets.length,
				createdAt: user.createdAt
			},
			entries: entriesResult,
			title: { text: 'User', href: `/users/${user.username}` }
		};
	});

	return result;
}) satisfies LayoutServerLoad;
