import type { EventRanking, NamedCategory } from './rankEntries';

export type ResultEntryInfo = {
	id: string;
	title: string;
	categoryId: number;
	previewUrl: string;
	user: { username: string; avatarUrl: string | null };
};

export type ResultEntry = Omit<ResultEntryInfo, 'categoryId'> & { categoryName: string };

export type ResultsView = {
	audienceFavorite: ResultEntry[];
	winners: { anchor: string; categoryName: string; entry: ResultEntry }[];
	categories: {
		id: number;
		name: string;
		anchor: string;
		entries: (ResultEntry & { rank: number | null })[];
	}[];
};

const anchorFor = (categoryId: number) => `ranking-${categoryId}`;

export function presentResults(
	ranking: EventRanking,
	entries: ResultEntryInfo[],
	categories: NamedCategory[]
): ResultsView {
	const infoById = new Map(entries.map((entry) => [entry.id, entry]));
	const nameById = new Map(categories.map((category) => [category.id, category.name]));

	const toResultEntry = (id: string): ResultEntry | null => {
		const info = infoById.get(id);
		if (!info) return null;
		const { categoryId, ...rest } = info;
		return { ...rest, categoryName: nameById.get(categoryId) ?? '' };
	};

	const audienceFavorite = ranking.audienceFavorite
		.map(toResultEntry)
		.filter((entry) => entry != null);

	const rankingByCategory = new Map(ranking.categories.map((c) => [c.categoryId, c.entries]));

	const presented = categories.flatMap((category) => {
		const ranked = (rankingByCategory.get(category.id) ?? []).flatMap(({ entryId, rank }) => {
			const entry = toResultEntry(entryId);
			return entry ? [{ ...entry, rank }] : [];
		});
		return ranked.length > 0
			? [{ id: category.id, name: category.name, anchor: anchorFor(category.id), entries: ranked }]
			: [];
	});

	const winnerIds = new Set(ranking.winners);
	const winners = presented.flatMap((category) =>
		category.entries
			.filter((entry) => winnerIds.has(entry.id))
			.map((entry) => ({ anchor: category.anchor, categoryName: category.name, entry }))
	);

	return { audienceFavorite, winners, categories: presented };
}
