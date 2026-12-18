import type { db as Db } from '#lib/server/db';
import { presentResults, type ResultsView } from '#lib/results/presentResults';
import { loadRankedEvents } from './loadRankedEvents';

type Tx = Pick<typeof Db, 'query'>;

export async function loadEventResults(
	tx: Tx,
	eventId: number,
	categories: { id: number; name: string }[]
): Promise<ResultsView> {
	const { entries: rows, ranking } = (await loadRankedEvents(tx, [eventId])).get(eventId)!;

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
