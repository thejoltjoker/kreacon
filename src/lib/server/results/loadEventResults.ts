import type { db as Db } from '#lib/server/db';
import { presentResults, type ResultsView } from '#lib/results/presentResults';
import { rankEntries } from '#lib/results/rankEntries';
import { eq } from 'drizzle-orm';

type Tx = Pick<typeof Db, 'query'>;

export async function loadEventResults(
	tx: Tx,
	eventId: number,
	categories: { id: number; name: string }[]
): Promise<ResultsView> {
	const rows = await tx.query.entries.findMany({
		where: (table) => eq(table.eventId, eventId),
		columns: { id: true, userId: true, categoryId: true, status: true, title: true },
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

	const ranking = rankEntries(rows.map((row) => ({ ...row, votes: row.votes.length })));

	return presentResults(
		ranking,
		rows.map((row) => ({
			id: row.id,
			title: row.title,
			categoryId: row.categoryId,
			previewUrl: row.preview.url,
			user: { username: row.user.username, avatarUrl: row.user.avatar?.url ?? null }
		})),
		categories
	);
}
