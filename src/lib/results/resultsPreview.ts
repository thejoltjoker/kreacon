import type { EventRanking, NamedCategory, RankedEntry } from './rankEntries';

type PreviewSource = { id: string; title: string; username: string };

type PreviewEntry = {
	entryId: string;
	title: string;
	username: string;
	votes: number;
	reactions: number;
};

type ResultsPreview = {
	categories: {
		categoryId: number;
		name: string;
		entries: (PreviewEntry & { rank: number | null })[];
	}[];
	audienceFavorite: PreviewEntry[];
};

export function buildResultsPreview(
	ranking: EventRanking,
	entries: PreviewSource[],
	categories: NamedCategory[]
): ResultsPreview {
	const entryById = new Map(entries.map((entry) => [entry.id, entry]));
	const categoryName = new Map(categories.map((category) => [category.id, category.name]));
	const rankedById = new Map(
		ranking.categories.flatMap((category) => category.entries.map((e) => [e.entryId, e] as const))
	);

	const detail = ({ entryId, votes, reactions }: RankedEntry): PreviewEntry[] => {
		const entry = entryById.get(entryId);
		if (!entry) return [];
		return [{ entryId, title: entry.title, username: entry.username, votes, reactions }];
	};

	return {
		categories: ranking.categories.map((category) => ({
			categoryId: category.categoryId,
			name: categoryName.get(category.categoryId) ?? '',
			entries: category.entries.flatMap((ranked) =>
				detail(ranked).map((entry) => ({ ...entry, rank: ranked.rank }))
			)
		})),
		audienceFavorite: ranking.audienceFavorite.flatMap((entryId) => {
			const ranked = rankedById.get(entryId);
			return ranked ? detail(ranked) : [];
		})
	};
}
