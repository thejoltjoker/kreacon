import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from './buildScreeningPlan';
import { onAirFromItem, parseOnAirState } from './onAir';

const duration = { rule: 'held' } as const;

describe('onAirFromItem', () => {
	it('reports the pre-show for the pre-show and title cards', () => {
		expect(onAirFromItem({ kind: 'pre-show', duration } as ScreeningItem)).toEqual({
			kind: 'pre-show'
		});
		expect(onAirFromItem({ kind: 'title', duration } as ScreeningItem)).toEqual({
			kind: 'pre-show'
		});
	});

	it('reports the category with its name and position', () => {
		const item = {
			kind: 'category-card',
			categoryName: 'Drawing',
			categoryIndex: 2,
			categoryCount: 4,
			duration
		} as ScreeningItem;
		expect(onAirFromItem(item)).toEqual({ kind: 'category', name: 'Drawing', n: 2, total: 4 });
	});

	it('reports the Entry from its entry card until the next cut', () => {
		const card = { kind: 'entry-card', entryId: 'abc', duration } as ScreeningItem;
		const entry = { kind: 'entry', entryId: 'abc', duration } as ScreeningItem;
		expect(onAirFromItem(card)).toEqual({ kind: 'entry', entryId: 'abc' });
		expect(onAirFromItem(entry)).toEqual({ kind: 'entry', entryId: 'abc' });
	});

	it('reports the outro and off for the hand-operated end', () => {
		expect(onAirFromItem({ kind: 'outro', duration } as ScreeningItem)).toEqual({ kind: 'outro' });
		expect(onAirFromItem({ kind: 'hand-operated-end', duration } as ScreeningItem)).toEqual({
			kind: 'off'
		});
	});
});

describe('parseOnAirState', () => {
	it('accepts every state', () => {
		for (const state of [
			{ kind: 'off' },
			{ kind: 'pre-show' },
			{ kind: 'category', name: 'Drawing', n: 1, total: 3 },
			{ kind: 'entry', entryId: 'abc' },
			{ kind: 'outro' }
		]) {
			expect(parseOnAirState(state)).toEqual(state);
		}
	});

	it('drops unknown fields', () => {
		expect(parseOnAirState({ kind: 'entry', entryId: 'abc', extra: 1 })).toEqual({
			kind: 'entry',
			entryId: 'abc'
		});
	});

	it('rejects malformed input', () => {
		for (const bad of [
			null,
			'off',
			{},
			{ kind: 'nope' },
			{ kind: 'entry' },
			{ kind: 'entry', entryId: '' },
			{ kind: 'category', name: 'x', n: 0, total: 1 },
			{ kind: 'category', name: 'x', n: 'a', total: 1 }
		]) {
			expect(parseOnAirState(bad)).toBeNull();
		}
	});
});
