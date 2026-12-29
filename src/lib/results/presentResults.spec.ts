import { describe, expect, it } from 'vitest';
import { presentResults, type ResultEntryInfo } from './presentResults';
import type { RankedEntry } from './rankEntries';

function info(id: string, categoryId: number): ResultEntryInfo {
	return {
		id,
		title: `Title ${id}`,
		categoryId,
		previewUrl: `/p/${id}.png`,
		user: { username: `user-${id}`, avatarUrl: null }
	};
}

function ranked(entryId: string, rank: number | null): RankedEntry {
	return { entryId, rank, votes: rank === null ? 0 : 1, reactions: 0 };
}

const categories = [
	{ id: 1, name: 'Wild' },
	{ id: 2, name: 'Oldschool Graphics' }
];

describe('presentResults', () => {
	it('is empty when nothing was ranked', () => {
		expect(
			presentResults(
				{ categories: [], winners: [], audienceFavorite: [] },
				[info('a', 1)],
				categories
			)
		).toEqual({ audienceFavorite: [], winners: [], categories: [] });
	});

	it('lists the Audience Favorite with its Category name', () => {
		const result = presentResults(
			{
				categories: [{ categoryId: 2, entries: [ranked('a', 1)] }],
				winners: ['a'],
				audienceFavorite: ['a']
			},
			[info('a', 2)],
			categories
		);
		expect(result.audienceFavorite).toEqual([
			{
				id: 'a',
				title: 'Title a',
				previewUrl: '/p/a.png',
				user: { username: 'user-a', avatarUrl: null },
				categoryName: 'Oldschool Graphics'
			}
		]);
	});

	it('lists every rank-1 Entry as a winner, ties included, in Category order', () => {
		const result = presentResults(
			{
				categories: [
					{ categoryId: 2, entries: [ranked('c', 1)] },
					{
						categoryId: 1,
						entries: [ranked('a', 1), ranked('b', 1), ranked('d', 3)]
					}
				],
				winners: ['c', 'a', 'b'],
				audienceFavorite: []
			},
			[info('a', 1), info('b', 1), info('c', 2), info('d', 1)],
			categories
		);
		expect(result.winners.map((w) => [w.entry.id, w.categoryName])).toEqual([
			['a', 'Wild'],
			['b', 'Wild'],
			['c', 'Oldschool Graphics']
		]);
		expect(result.categories.map((c) => c.name)).toEqual(['Wild', 'Oldschool Graphics']);
		expect(result.categories[0].entries.map((e) => [e.id, e.rank])).toEqual([
			['a', 1],
			['b', 1],
			['d', 3]
		]);
	});

	it('shows no winner and no rank in a Category where no Entry has Votes', () => {
		const result = presentResults(
			{
				categories: [{ categoryId: 2, entries: [ranked('c', null)] }],
				winners: [],
				audienceFavorite: []
			},
			[info('c', 2)],
			categories
		);
		expect(result.winners).toEqual([]);
		expect(result.categories[0].entries[0].rank).toBeNull();
	});

	it('gives each Category a stable anchor id', () => {
		const result = presentResults(
			{
				categories: [{ categoryId: 2, entries: [ranked('c', 1)] }],
				winners: ['c'],
				audienceFavorite: []
			},
			[info('c', 2)],
			categories
		);
		expect(result.categories[0].anchor).toBe('ranking-2');
		expect(result.winners[0].anchor).toBe('ranking-2');
	});

	it('skips ranked Entries it has no details for', () => {
		const result = presentResults(
			{
				categories: [{ categoryId: 1, entries: [ranked('x', 1)] }],
				winners: ['x'],
				audienceFavorite: ['x']
			},
			[],
			categories
		);
		expect(result).toEqual({ audienceFavorite: [], winners: [], categories: [] });
	});
});
