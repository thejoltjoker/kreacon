import { describe, expect, it } from 'vitest';
import type { PlanEntry } from './buildScreeningPlan';
import {
	duplicateScreeningTimings,
	nextScreeningSettings,
	resolveScreeningSettings,
	type StoredScreening
} from './screeningSettings';

const stored = (overrides: Partial<StoredScreening> = {}): StoredScreening => ({
	categoryOrder: [2, 1],
	seed: 42,
	locked: false,
	frozenEntryOrder: [],
	categoryCardMs: 3000,
	entryCardMs: 4000,
	stillMs: 20000,
	...overrides
});

const entry = (id: string, eventCategoryId = 1): PlanEntry => ({
	id,
	title: id,
	author: 'a',
	eventCategoryId,
	categoryName: `Category ${eventCategoryId}`,
	mediaType: 'image',
	mediaId: `m-${id}`,
	previewId: null,
	recordingId: null,
	status: 'published',
	ticketStatus: 'active'
});

describe('resolveScreeningSettings', () => {
	it('defaults to the Event order and the default timings before the first save', () => {
		expect(resolveScreeningSettings(null, { eventId: 7, eventCategoryIds: [3, 1, 2] })).toEqual({
			categoryOrder: [3, 1, 2],
			seed: 7,
			locked: false,
			frozenEntryOrder: [],
			categoryCardMs: 5000,
			entryCardMs: 5000,
			stillMs: 15000
		});
	});

	it('keeps the saved order, drops removed Categories and appends new ones', () => {
		const settings = resolveScreeningSettings(stored({ categoryOrder: [2, 9, 1] }), {
			eventId: 1,
			eventCategoryIds: [1, 2, 4]
		});
		expect(settings.categoryOrder).toEqual([2, 1, 4]);
		expect(settings.seed).toBe(42);
		expect(settings.stillMs).toBe(20000);
	});
});

describe('duplicateScreeningTimings', () => {
	it('carries over the timings and nothing else', () => {
		expect(duplicateScreeningTimings(stored({ locked: true, frozenEntryOrder: ['a'] }))).toEqual({
			categoryCardMs: 3000,
			entryCardMs: 4000,
			stillMs: 20000
		});
	});
});

describe('nextScreeningSettings', () => {
	const entries = [entry('a'), entry('b'), entry('c')];
	const input = {
		categoryOrder: [1],
		seed: 5,
		locked: false,
		categoryCardMs: 1000,
		entryCardMs: 2000,
		stillMs: 3000
	};

	it('saves the submitted order, seed and timings', () => {
		const next = nextScreeningSettings(null, input, entries);
		expect(next).toMatchObject({ ...input, frozenEntryOrder: [] });
	});

	it('freezes the order the plan would play when locking', () => {
		const next = nextScreeningSettings(null, { ...input, locked: true }, entries);
		const unlocked = nextScreeningSettings(null, input, entries);
		expect(next.locked).toBe(true);
		expect(next.frozenEntryOrder).toHaveLength(3);
		expect(next.frozenEntryOrder.sort()).toEqual(['a', 'b', 'c']);
		expect(unlocked.frozenEntryOrder).toEqual([]);
	});

	it('freezes the shuffle of the submitted seed', () => {
		const first = nextScreeningSettings(null, { ...input, locked: true, seed: 1 }, entries);
		const second = nextScreeningSettings(null, { ...input, locked: true, seed: 1 }, entries);
		expect(first.frozenEntryOrder).toEqual(second.frozenEntryOrder);
	});

	it('keeps the frozen order and the seed while it stays locked', () => {
		const previous = stored({ locked: true, seed: 42, frozenEntryOrder: ['c', 'b', 'a'] });
		const next = nextScreeningSettings(previous, { ...input, locked: true, seed: 999 }, entries);
		expect(next.frozenEntryOrder).toEqual(['c', 'b', 'a']);
		expect(next.seed).toBe(42);
	});

	it('clears the frozen order on unlock', () => {
		const previous = stored({ locked: true, frozenEntryOrder: ['c', 'b', 'a'] });
		expect(nextScreeningSettings(previous, input, entries).frozenEntryOrder).toEqual([]);
	});
});
