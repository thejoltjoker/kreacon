import type { EntryMarks } from '#lib/results/entryMarks';
import type { ResultEntry, ResultsView } from '#lib/results/presentResults';
import { categoryFixtures } from './categories';
import { entryFixtures } from './entries';

const eventName = 'Kreacon 2025';

export const entryMarksFixtures = {
	rankOne: { rankOne: { categoryName: categoryFixtures[0].name, eventName } },
	audienceFavorite: { audienceFavorite: { eventName } },
	both: {
		rankOne: { categoryName: categoryFixtures[0].name, eventName },
		audienceFavorite: { eventName }
	}
} satisfies Record<string, EntryMarks>;

const resultEntryFixtures: ResultEntry[] = entryFixtures.map((entry) => ({
	id: entry.id,
	title: entry.title,
	previewUrl: entry.preview.url,
	user: { username: entry.user.username, avatarUrl: entry.user.avatar?.url ?? null },
	categoryName: entry.category.name
}));

export const resultEntryFixture = resultEntryFixtures[0];

const [first, second, third] = resultEntryFixtures;

export const resultsViewFixture: ResultsView = {
	audienceFavorite: [first],
	winners: [{ anchor: 'ranking-1', categoryName: first.categoryName, entry: first }],
	categories: [
		{
			id: 1,
			name: first.categoryName,
			anchor: 'ranking-1',
			entries: [
				{ ...first, rank: 1 },
				{ ...third, rank: 2 }
			]
		},
		{
			id: 2,
			name: second.categoryName,
			anchor: 'ranking-2',
			entries: [{ ...second, rank: null }]
		}
	]
};

export const resultsViewFixtures = {
	default: resultsViewFixture,
	noVotes: {
		audienceFavorite: [],
		winners: [],
		categories: resultsViewFixture.categories.map((category) => ({
			...category,
			entries: category.entries.map((entry) => ({ ...entry, rank: null }))
		}))
	}
} satisfies Record<string, ResultsView>;
