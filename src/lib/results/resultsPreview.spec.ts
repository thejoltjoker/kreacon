import { describe, expect, it } from 'vitest';
import type { EventRanking } from './rankEntries';
import { buildResultsPreview } from './resultsPreview';

const entries = [
	{ id: 'a', title: 'Alpha', username: 'ann' },
	{ id: 'b', title: 'Beta', username: 'bob' },
	{ id: 'c', title: 'Gamma', username: 'cat' }
];
const ranked: EventRanking = {
	categories: [
		{
			categoryId: 1,
			entries: [
				{ entryId: 'b', rank: 1, votes: 5, reactions: 0 },
				{ entryId: 'a', rank: 2, votes: 3, reactions: 2 }
			]
		},
		{ categoryId: 2, entries: [{ entryId: 'c', rank: 1, votes: 1, reactions: 4 }] }
	],
	winners: ['b', 'c'],
	audienceFavorite: ['b']
};
const categories = [
	{ id: 1, name: 'Photo' },
	{ id: 2, name: 'Video' }
];

describe('buildResultsPreview', () => {
	it('lists ranked Entries per Category with their Vote and Reaction counts', () => {
		const preview = buildResultsPreview(ranked, entries, categories);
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

	it('resolves the Audience Favorite to Entry details with its counts', () => {
		const preview = buildResultsPreview(
			{ ...ranked, audienceFavorite: ['a', 'b'] },
			entries,
			categories
		);
		expect(preview.audienceFavorite).toEqual([
			{ entryId: 'a', title: 'Alpha', username: 'ann', votes: 3, reactions: 2 },
			{ entryId: 'b', title: 'Beta', username: 'bob', votes: 5, reactions: 0 }
		]);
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
