import { describe, expect, it } from 'vitest';
import type { EventRanking } from './rankEntries';
import { buildResultsPreview } from './resultsPreview';

const entries = [
	{ id: 'a', title: 'Alpha', username: 'ann', votes: 3, reactions: 2 },
	{ id: 'b', title: 'Beta', username: 'bob', votes: 5, reactions: 0 },
	{ id: 'c', title: 'Gamma', username: 'cat', votes: 1, reactions: 4 }
];
const categories = [
	{ id: 1, name: 'Photo' },
	{ id: 2, name: 'Video' }
];

describe('buildResultsPreview', () => {
	it('lists ranked Entries per Category with their Vote counts', () => {
		const ranking: EventRanking = {
			categories: [
				{
					categoryId: 1,
					entries: [
						{ entryId: 'b', rank: 1 },
						{ entryId: 'a', rank: 2 }
					]
				},
				{ categoryId: 2, entries: [{ entryId: 'c', rank: 1 }] }
			],
			winners: ['b', 'c'],
			audienceFavorite: ['b']
		};
		const preview = buildResultsPreview(ranking, entries, categories);
		expect(preview.categories).toEqual([
			{
				categoryId: 1,
				name: 'Photo',
				entries: [
					{ entryId: 'b', rank: 1, title: 'Beta', username: 'bob', votes: 5, reactions: 0 },
					{ entryId: 'a', rank: 2, title: 'Alpha', username: 'ann', votes: 3, reactions: 2 }
				]
			},
			{
				categoryId: 2,
				name: 'Video',
				entries: [
					{ entryId: 'c', rank: 1, title: 'Gamma', username: 'cat', votes: 1, reactions: 4 }
				]
			}
		]);
	});

	it('resolves the Audience Favorite to Entry details', () => {
		const ranking: EventRanking = { categories: [], winners: [], audienceFavorite: ['a', 'b'] };
		const preview = buildResultsPreview(ranking, entries, categories);
		expect(preview.audienceFavorite.map((e) => e.entryId)).toEqual(['a', 'b']);
		expect(preview.audienceFavorite[1]).toMatchObject({ title: 'Beta', votes: 5 });
	});

	it('is empty when nothing is ranked', () => {
		const preview = buildResultsPreview(
			{ categories: [], winners: [], audienceFavorite: [] },
			[],
			[]
		);
		expect(preview).toEqual({ categories: [], audienceFavorite: [] });
	});
});
