import type { EventRanking } from './rankEntries';

export type EventResults = { eventName: string; ranking: EventRanking };

export type EntryMarks = {
	rankOne?: { categoryName: string; eventName?: string };
	audienceFavorite?: { eventName?: string };
};

export type MarkableEntry = {
	id: string;
	eventId: number;
	category: { name: string };
};

export function entryMarks(
	resultsByEvent: Map<number, EventResults>,
	entry: MarkableEntry
): EntryMarks | undefined {
	const results = resultsByEvent.get(entry.eventId);
	if (!results) return undefined;
	const { eventName, ranking } = results;

	const isRankOne = ranking.winners.includes(entry.id);
	const isFavorite = ranking.audienceFavorite.includes(entry.id);

	if (!isRankOne && !isFavorite) return undefined;
	return {
		...(isRankOne && { rankOne: { categoryName: entry.category.name, eventName } }),
		...(isFavorite && { audienceFavorite: { eventName } })
	};
}
