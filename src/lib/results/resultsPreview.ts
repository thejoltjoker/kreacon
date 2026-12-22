import type { EventRanking } from './rankEntries';

type PreviewSource = {
	id: string;
	title: string;
	username: string;
	votes: number;
	reactions: number;
};

type PreviewEntry = {
	entryId: string;
	rank?: number;
	title: string;
	username: string;
	votes: number;
	reactions: number;
};

export type ResultsPreview = {
	categories: { categoryId: number; name: string; entries: PreviewEntry[] }[];
	audienceFavorite: PreviewEntry[];
};

export function buildResultsPreview(
	ranking: EventRanking,
	entries: PreviewSource[],
	categories: { id: number; name: string }[]
): ResultsPreview {
	const entryById = new Map(entries.map((entry) => [entry.id, entry]));
	const categoryName = new Map(categories.map((category) => [category.id, category.name]));

	const detail = (entryId: string, rank?: number): PreviewEntry[] => {
		const entry = entryById.get(entryId);
		if (!entry) return [];
		return [
			{
				entryId,
				...(rank === undefined ? {} : { rank }),
				title: entry.title,
				username: entry.username,
				votes: entry.votes,
				reactions: entry.reactions
			}
		];
	};

	return {
		categories: ranking.categories.map((category) => ({
			categoryId: category.categoryId,
			name: categoryName.get(category.categoryId) ?? '',
			entries: category.entries.flatMap(({ entryId, rank }) => detail(entryId, rank))
		})),
		audienceFavorite: ranking.audienceFavorite.flatMap((entryId) => detail(entryId))
	};
}
