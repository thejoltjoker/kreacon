import { describe, expect, it } from 'vitest';
import { rankEntries, type RankableEntry } from './rankEntries';

const active = { status: 'active' } as const;

function entry(overrides: Partial<RankableEntry> & { id: string }): RankableEntry {
	return {
		userId: `owner-${overrides.id}`,
		categoryId: 1,
		status: 'published',
		ticket: active,
		votes: 0,
		reactions: [],
		...overrides
	};
}

function ranks(result: ReturnType<typeof rankEntries>) {
	return result.categories.map(({ categoryId, entries }) => ({
		categoryId,
		entries: entries.map(({ entryId, rank }) => ({ entryId, rank }))
	}));
}

function reactions(n: number) {
	return Array.from({ length: n }, (_, i) => ({ userId: `fan-${i}` }));
}

describe('rankEntries', () => {
	it('returns nothing for an Event without Entries', () => {
		expect(rankEntries([])).toEqual({ categories: [], winners: [], audienceFavorite: [] });
	});

	it('orders a Category by Votes descending', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 1 }),
			entry({ id: 'b', votes: 3 }),
			entry({ id: 'c', votes: 2 })
		]);
		expect(ranks(result)).toEqual([
			{
				categoryId: 1,
				entries: [
					{ entryId: 'b', rank: 1 },
					{ entryId: 'c', rank: 2 },
					{ entryId: 'a', rank: 3 }
				]
			}
		]);
	});

	it('breaks Vote ties by Votes plus Reactions', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 2, reactions: reactions(1) }),
			entry({ id: 'b', votes: 2, reactions: reactions(3) })
		]);
		expect(ranks(result)[0].entries).toEqual([
			{ entryId: 'b', rank: 1 },
			{ entryId: 'a', rank: 2 }
		]);
	});

	it('does not let Reactions outrank a higher Vote count', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 1, reactions: reactions(10) }),
			entry({ id: 'b', votes: 2 })
		]);
		expect(result.categories[0].entries.map((e) => e.entryId)).toEqual(['b', 'a']);
	});

	it('gives level Entries a shared rank and skips the next rank', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 5 }),
			entry({ id: 'b', votes: 5 }),
			entry({ id: 'c', votes: 2 })
		]);
		expect(ranks(result)[0].entries).toEqual([
			{ entryId: 'a', rank: 1 },
			{ entryId: 'b', rank: 1 },
			{ entryId: 'c', rank: 3 }
		]);
	});

	it('ignores Reactions from the Entry owner', () => {
		const result = rankEntries([
			entry({ id: 'a', userId: 'u1', votes: 1, reactions: [{ userId: 'u1' }, { userId: 'u1' }] }),
			entry({ id: 'b', votes: 1, reactions: reactions(1) })
		]);
		expect(ranks(result)[0].entries).toEqual([
			{ entryId: 'b', rank: 1 },
			{ entryId: 'a', rank: 2 }
		]);
	});

	it('excludes Entries that are not published', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 9, status: 'rejected' }),
			entry({ id: 'b', votes: 1 })
		]);
		expect(ranks(result)[0].entries).toEqual([{ entryId: 'b', rank: 1 }]);
	});

	it('excludes Entries whose owner has a revoked or missing Ticket', () => {
		const result = rankEntries([
			entry({ id: 'a', votes: 9, ticket: { status: 'revoked' } }),
			entry({ id: 'b', votes: 1 }),
			entry({ id: 'c', votes: 4, ticket: null })
		]);
		expect(ranks(result)[0].entries).toEqual([{ entryId: 'b', rank: 1 }]);
	});

	it('ranks each Category on its own', () => {
		const result = rankEntries([
			entry({ id: 'a', categoryId: 1, votes: 1 }),
			entry({ id: 'b', categoryId: 2, votes: 7 }),
			entry({ id: 'c', categoryId: 2, votes: 3 })
		]);
		expect(ranks(result)).toEqual([
			{ categoryId: 1, entries: [{ entryId: 'a', rank: 1 }] },
			{
				categoryId: 2,
				entries: [
					{ entryId: 'b', rank: 1 },
					{ entryId: 'c', rank: 2 }
				]
			}
		]);
	});

	it('omits a Category whose Entries are all hidden', () => {
		const result = rankEntries([entry({ id: 'a', categoryId: 3, status: 'pending', votes: 2 })]);
		expect(result).toEqual({ categories: [], winners: [], audienceFavorite: [] });
	});

	describe('winners', () => {
		it('are the rank-1 Entries of each Category, ties included', () => {
			const result = rankEntries([
				entry({ id: 'a', categoryId: 1, votes: 2 }),
				entry({ id: 'b', categoryId: 1, votes: 2 }),
				entry({ id: 'c', categoryId: 1, votes: 1 }),
				entry({ id: 'd', categoryId: 2, votes: 5 })
			]);
			expect(result.winners).toEqual(['a', 'b', 'd']);
		});

		it('are empty for a Category where no Entry has Votes', () => {
			const result = rankEntries([
				entry({ id: 'a', categoryId: 1, votes: 0, reactions: reactions(1) }),
				entry({ id: 'b', categoryId: 1, votes: 0 }),
				entry({ id: 'c', categoryId: 2, votes: 3 })
			]);
			expect(result.winners).toEqual(['c']);
		});
	});

	it('leaves Entries unranked in a Category where no Entry has Votes', () => {
		const result = rankEntries([
			entry({ id: 'a', categoryId: 1, votes: 0, reactions: reactions(1) }),
			entry({ id: 'b', categoryId: 1, votes: 0 })
		]);
		expect(ranks(result)[0].entries).toEqual([
			{ entryId: 'a', rank: null },
			{ entryId: 'b', rank: null }
		]);
	});

	it('reports each ranked Entry with its Votes and Reactions from others', () => {
		const result = rankEntries([
			entry({
				id: 'a',
				userId: 'u1',
				votes: 2,
				reactions: [{ userId: 'u1' }, { userId: 'fan-0' }, { userId: 'fan-1' }]
			})
		]);
		expect(result.categories[0].entries).toEqual([
			{ entryId: 'a', rank: 1, votes: 2, reactions: 2 }
		]);
	});

	describe('Audience Favorite', () => {
		it('is the Entry with the most Votes across Categories', () => {
			const result = rankEntries([
				entry({ id: 'a', categoryId: 1, votes: 4 }),
				entry({ id: 'b', categoryId: 2, votes: 6 })
			]);
			expect(result.audienceFavorite).toEqual(['b']);
		});

		it('breaks a Vote tie by Votes plus Reactions', () => {
			const result = rankEntries([
				entry({ id: 'a', categoryId: 1, votes: 4, reactions: reactions(2) }),
				entry({ id: 'b', categoryId: 2, votes: 4, reactions: reactions(1) })
			]);
			expect(result.audienceFavorite).toEqual(['a']);
		});

		it('is shared when Votes and Reactions are level', () => {
			const result = rankEntries([
				entry({ id: 'a', categoryId: 1, votes: 4 }),
				entry({ id: 'b', categoryId: 2, votes: 4 }),
				entry({ id: 'c', categoryId: 2, votes: 1 })
			]);
			expect(result.audienceFavorite).toEqual(['a', 'b']);
		});

		it('ignores hidden Entries and owner Reactions', () => {
			const result = rankEntries([
				entry({ id: 'a', votes: 9, status: 'rejected' }),
				entry({ id: 'b', userId: 'u1', votes: 2, reactions: [{ userId: 'u1' }] }),
				entry({ id: 'c', votes: 2, reactions: reactions(1) })
			]);
			expect(result.audienceFavorite).toEqual(['c']);
		});

		it('is empty when nobody has Votes', () => {
			const result = rankEntries([entry({ id: 'a', reactions: reactions(2) }), entry({ id: 'b' })]);
			expect(result.audienceFavorite).toEqual([]);
		});
	});
});
