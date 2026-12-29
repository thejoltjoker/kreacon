import { db } from '#lib/server/db';
import { entries, tickets } from '#lib/server/db/schema';
import votes from '#lib/server/db/schema/vote';
import { entryDetailColumns, entryDetailWith } from '#lib/server/entries/entryDetailQuery';
import { entryListVisibility } from '#lib/server/entryVisibility';
import { and, count, eq, sql } from 'drizzle-orm';

export async function loadVisibleEntryDetail(opts: {
	id: string;
	viewerId: string | undefined;
	logger: { info: (msg: string) => void };
}) {
	return db.transaction(async (tx) => {
		const entry = await tx.query.entries.findFirst({
			where: (table) =>
				and(
					eq(table.id, opts.id),
					entryListVisibility(opts.viewerId, {
						userId: table.userId,
						eventId: table.eventId,
						status: table.status
					})
				),
			columns: entryDetailColumns,
			with: {
				...entryDetailWith,
				reactions: {
					columns: {
						userId: true,
						value: true,
						createdAt: true
					},
					with: {
						user: {
							with: { avatar: { columns: { url: true } } },
							columns: {
								username: true
							}
						}
					},
					orderBy: (table, { desc }) => [desc(table.updatedAt)]
				},
				votes: opts.viewerId
					? {
							where: eq(votes.userId, opts.viewerId)
						}
					: undefined
			}
		});

		if (entry == null) return null;

		const ownerTicket = await tx.query.tickets.findFirst({
			where: and(eq(tickets.userId, entry.userId), eq(tickets.eventId, entry.eventId)),
			columns: { status: true }
		});

		const viewerTicket = opts.viewerId
			? await tx.query.tickets.findFirst({
					where: and(eq(tickets.userId, opts.viewerId), eq(tickets.eventId, entry.eventId)),
					columns: { status: true }
				})
			: undefined;

		const [{ voteCount }] = await tx
			.select({ voteCount: count() })
			.from(votes)
			.where(eq(votes.entryId, entry.id));

		await tx
			.update(entries)
			.set({ views: sql`${entries.views} + 1` })
			.where(eq(entries.id, opts.id));

		opts.logger.info(`Incremented view count for entry ID: ${opts.id}`);

		return { entry, ownerTicket, viewerTicket, voteCount };
	});
}
