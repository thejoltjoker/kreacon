import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from './buildScreeningPlan';
import { decideResume, parsePosition, serializePosition } from './resumePosition';

const entry = (entryId: string, title: string): ScreeningItem => ({
	kind: 'entry',
	entryId,
	title,
	author: 'a',
	categoryName: 'Demo',
	n: 1,
	total: 1,
	mediaType: 'image',
	mediaId: 'm',
	previewId: null,
	recordingId: null,
	duration: { rule: 'fixed', ms: 1000 }
});

const plan: ScreeningItem[] = [
	{ kind: 'pre-show', duration: { rule: 'held' } },
	{ kind: 'title', duration: { rule: 'fixed', ms: 1000 } },
	{
		kind: 'category-card',
		eventCategoryId: 1,
		categoryName: 'Demo',
		categoryIndex: 0,
		categoryCount: 1,
		entryCount: 2,
		repeat: false,
		duration: { rule: 'fixed', ms: 1000 }
	},
	entry('a', 'Alpha'),
	entry('b', 'Beta'),
	{ kind: 'outro', duration: { rule: 'held' } }
];

describe('decideResume', () => {
	it('offers the saved Entry by title', () => {
		const saved = parsePosition(serializePosition(plan, 4));
		expect(decideResume(plan, saved)).toEqual({ index: 4, title: 'Beta' });
	});

	it('follows the item when a re-prepare moved it', () => {
		const saved = parsePosition(serializePosition(plan, 4));
		const without = plan.filter((item) => !(item.kind === 'entry' && item.entryId === 'a'));
		expect(decideResume(without, saved)).toEqual({ index: 3, title: 'Beta' });
	});

	it('offers nothing when the saved item is gone', () => {
		const saved = parsePosition(serializePosition(plan, 4));
		const without = plan.filter((item) => !(item.kind === 'entry' && item.entryId === 'b'));
		expect(decideResume(without, saved)).toBeNull();
	});

	it('offers nothing before the show started or without a saved position', () => {
		expect(decideResume(plan, parsePosition(serializePosition(plan, 0)))).toBeNull();
		expect(decideResume(plan, null)).toBeNull();
	});

	it('names a Category card by its Category and other items by nothing', () => {
		expect(decideResume(plan, parsePosition(serializePosition(plan, 2)))).toEqual({
			index: 2,
			title: 'Demo'
		});
		expect(decideResume(plan, parsePosition(serializePosition(plan, 5)))).toEqual({
			index: 5,
			title: null
		});
	});
});

describe('parsePosition', () => {
	it('rejects missing, malformed and wrongly shaped values', () => {
		expect(parsePosition(null)).toBeNull();
		expect(parsePosition('nope')).toBeNull();
		expect(parsePosition('{"index":"3","id":"x"}')).toBeNull();
		expect(parsePosition('{"index":-1,"id":"x"}')).toBeNull();
	});
});
