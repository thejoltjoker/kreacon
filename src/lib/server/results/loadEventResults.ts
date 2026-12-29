import { previewUrlOrStandIn } from '#lib/entries/preview';
import { presentResults, type ResultsView } from '#lib/results/presentResults';
import type { NamedCategory } from '#lib/results/rankEntries';
import { loadRankedEvent, type Tx } from './loadRankedEvents';

export async function loadEventResults(
	tx: Tx,
	eventId: number,
	categories: NamedCategory[]
): Promise<ResultsView> {
	const { entries: rows, ranking } = await loadRankedEvent(tx, eventId);

	return presentResults(
		ranking,
		rows.map((row) => ({
			id: row.id,
			title: row.title,
			categoryId: row.categoryId,
			previewUrl: previewUrlOrStandIn(row),
			user: { username: row.user.username, avatarUrl: row.user.avatar?.url ?? null }
		})),
		categories
	);
}
