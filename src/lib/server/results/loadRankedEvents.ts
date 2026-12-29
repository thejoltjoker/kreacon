import type { db as Db } from '#lib/server/db';
import { rankEntries } from '#lib/results/rankEntries';
import { inArray } from 'drizzle-orm';

export type Tx = Pick<typeof Db, 'query'>;

export async function loadRankedEvents(tx: Tx, eventIds: number[]) {
	const rows = eventIds.length === 0 ? [] : await loadRows(tx, eventIds);
	return new Map(
		eventIds.map((eventId) => {
			const entries = rows.filter((row) => row.eventId === eventId);
			const ranking = rankEntries(
				entries.map((entry) => ({ ...entry, votes: entry.votes.length }))
			);
			return [eventId, { entries, ranking }] as const;
		})
	);
}

export async function loadRankedEvent(tx: Tx, eventId: number) {
	const ranked = (await loadRankedEvents(tx, [eventId])).get(eventId);
	if (!ranked) throw new Error(`No Ranking loaded for Event ${eventId}`);
	return ranked;
}

function loadRows(tx: Tx, eventIds: number[]) {
	return tx.query.entries.findMany({
		where: (table) => inArray(table.eventId, eventIds),
		columns: {
			id: true,
			userId: true,
			categoryId: true,
			status: true,
			eventId: true,
			title: true
		},
		with: {
			ticket: { columns: { status: true } },
			votes: { columns: { userId: true } },
			reactions: { columns: { userId: true } },
			preview: { columns: { url: true } },
			user: {
				columns: { username: true },
				with: { avatar: { columns: { url: true } } }
			}
		}
	});
}
