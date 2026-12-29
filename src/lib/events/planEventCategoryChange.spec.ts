import { describe, expect, it } from 'vitest';
import { planEventCategoryChange, repeatedCategoryIds } from './planEventCategoryChange';

const submissionsOpenAt = new Date('2026-06-01T12:00:00Z');
const beforeStart = new Date('2026-05-01T12:00:00Z');
const afterStart = new Date('2026-06-01T12:00:00Z');

const pixel = { categoryId: 1, entryCount: 0 };
const music = { categoryId: 2, entryCount: 0 };
const graphics = { categoryId: 3, entryCount: 2 };

describe('planEventCategoryChange', () => {
	it('allows removing a Category with no Entries before the Event starts', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, music],
			requestedCategoryIds: [1],
			now: beforeStart
		});

		expect(result).toEqual({
			allowed: true,
			toRemove: [music],
			toAdd: []
		});
	});

	it('blocks removal after submissionsOpenAt has passed', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, music],
			requestedCategoryIds: [1],
			now: afterStart
		});

		expect(result).toEqual({
			allowed: false,
			reason: 'started',
			categories: [music]
		});
	});

	it('blocks removal when a Category has Entries, even before the Event starts', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, graphics],
			requestedCategoryIds: [1],
			now: beforeStart
		});

		expect(result).toEqual({
			allowed: false,
			reason: 'entries',
			categories: [graphics]
		});
	});

	it('allows adding a Category after the Event has started', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel],
			requestedCategoryIds: [1, 2],
			now: afterStart
		});

		expect(result).toEqual({
			allowed: true,
			toRemove: [],
			toAdd: [2]
		});
	});

	it('plans add and remove in the same change before the Event starts', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, music],
			requestedCategoryIds: [1, 3],
			now: beforeStart
		});

		expect(result).toEqual({
			allowed: true,
			toRemove: [music],
			toAdd: [3]
		});
	});

	it('returns an empty plan when the requested Categories do not change', () => {
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, music],
			requestedCategoryIds: [2, 1],
			now: beforeStart
		});

		expect(result).toEqual({
			allowed: true,
			toRemove: [],
			toAdd: []
		});
	});

	it('lists every affected Category when a blocked removal is requested', () => {
		const otherWithEntries = { categoryId: 4, entryCount: 1 };
		const result = planEventCategoryChange({
			submissionsOpenAt,
			currentCategories: [pixel, graphics, otherWithEntries],
			requestedCategoryIds: [1],
			now: beforeStart
		});

		expect(result).toEqual({
			allowed: false,
			reason: 'entries',
			categories: [graphics, otherWithEntries]
		});
	});
});

describe('repeatedCategoryIds', () => {
	it('lists each Category picked more than once, ignoring unpicked rows', () => {
		expect(repeatedCategoryIds([1, 2, 1, 0, 0, 3, 2, 1])).toEqual([1, 2]);
	});

	it('returns nothing when every Category is picked once', () => {
		expect(repeatedCategoryIds([3, 1, 2])).toEqual([]);
	});
});
