import { describe, expect, it } from 'vitest';
import { entryMarks, type EventResults } from './entryMarks';

const results = new Map<number, EventResults>([
	[
		1,
		{
			eventName: 'Kreacon 2025',
			ranking: {
				categories: [
					{
						categoryId: 10,
						entries: [
							{ entryId: 'a', rank: 1, votes: 1, reactions: 0 },
							{ entryId: 'b', rank: 1, votes: 1, reactions: 0 },
							{ entryId: 'c', rank: 3, votes: 1, reactions: 0 }
						]
					}
				],
				winners: ['a', 'b'],
				audienceFavorite: ['a']
			}
		}
	]
]);

const entry = (id: string, eventId = 1, categoryId = 10, categoryName = 'Wild') => ({
	id,
	eventId,
	categoryId,
	category: { name: categoryName }
});

describe('entryMarks', () => {
	it('marks a rank-1 Entry with its Category and Event', () => {
		expect(entryMarks(results, entry('b'))).toEqual({
			rankOne: { categoryName: 'Wild', eventName: 'Kreacon 2025' }
		});
	});

	it('marks every tied rank-1 Entry', () => {
		expect(entryMarks(results, entry('a'))?.rankOne).toBeDefined();
		expect(entryMarks(results, entry('b'))?.rankOne).toBeDefined();
	});

	it('marks the Audience Favorite in addition to rank 1', () => {
		expect(entryMarks(results, entry('a'))).toEqual({
			rankOne: { categoryName: 'Wild', eventName: 'Kreacon 2025' },
			audienceFavorite: { eventName: 'Kreacon 2025' }
		});
	});

	it('does not mark an Entry in a Category without Votes', () => {
		const noVotes = new Map<number, EventResults>([
			[
				1,
				{
					eventName: 'Kreacon 2025',
					ranking: {
						categories: [
							{ categoryId: 10, entries: [{ entryId: 'a', rank: null, votes: 0, reactions: 0 }] }
						],
						winners: [],
						audienceFavorite: []
					}
				}
			]
		]);
		expect(entryMarks(noVotes, entry('a'))).toBeUndefined();
	});

	it('does not mark lower ranks', () => {
		expect(entryMarks(results, entry('c'))).toBeUndefined();
	});

	it('does not mark Entries missing from the ranking', () => {
		expect(entryMarks(results, entry('hidden'))).toBeUndefined();
	});

	it('does not mark Entries of Events without visible Results', () => {
		expect(entryMarks(results, entry('a', 2))).toBeUndefined();
	});
});
