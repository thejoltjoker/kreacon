import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from './buildScreeningPlan';
import {
	initialPlayerState,
	itemAdvance,
	reducePlayer,
	type PlayerAction,
	type PlayerState
} from './playerMachine';

const entryItem = (duration: ScreeningItem['duration']): ScreeningItem => ({
	kind: 'entry',
	entryId: 'e',
	title: 't',
	author: 'a',
	categoryName: 'c',
	n: 1,
	total: 1,
	mediaType: 'image',
	mediaId: 'm',
	previewId: null,
	recordingId: null,
	duration
});

const plan: ScreeningItem[] = [
	{ kind: 'pre-show', duration: { rule: 'held' } },
	{ kind: 'title', duration: { rule: 'fixed', ms: 5000 } },
	entryItem({ rule: 'media' }),
	entryItem({ rule: 'manual' }),
	{ kind: 'outro', duration: { rule: 'held' } }
];

const run = (actions: PlayerAction[], from: PlayerState = initialPlayerState) =>
	actions.reduce((state, action) => reducePlayer(plan, state, action), from);

describe('reducePlayer', () => {
	it('holds the pre-show until start', () => {
		expect(run(['item-elapsed', 'media-ended', 'media-failed']).index).toBe(0);
		expect(run(['start']).index).toBe(1);
	});

	it('treats next on the pre-show as start', () => {
		expect(run(['next']).index).toBe(1);
	});

	it('advances a fixed item when its time elapses, and ignores media events', () => {
		const started = run(['start']);
		expect(run(['media-ended'], started).index).toBe(1);
		expect(run(['item-elapsed'], started).index).toBe(2);
	});

	it('advances a media item when the media ends or fails, and ignores the timer', () => {
		const onMedia = run(['start', 'item-elapsed']);
		expect(run(['item-elapsed'], onMedia).index).toBe(2);
		expect(run(['media-ended'], onMedia).index).toBe(3);
		expect(run(['media-failed'], onMedia).index).toBe(3);
	});

	it('holds a hand-operated item until next', () => {
		const onManual = run(['start', 'item-elapsed', 'media-ended']);
		expect(run(['item-elapsed', 'media-ended'], onManual).index).toBe(3);
		expect(run(['next'], onManual).index).toBe(4);
	});

	it('lets next skip any item', () => {
		expect(run(['start', 'next']).index).toBe(2);
	});

	it('stays on the held outro', () => {
		const onOutro = run(['start', 'next', 'next', 'next']);
		expect(onOutro.index).toBe(4);
		expect(run(['next', 'item-elapsed', 'start'], onOutro).index).toBe(4);
	});

	it('does not restart from later items', () => {
		expect(run(['start', 'start']).index).toBe(1);
	});
});

describe('itemAdvance', () => {
	it('says how each duration rule advances', () => {
		expect(itemAdvance(plan[0])).toEqual({ by: 'none' });
		expect(itemAdvance(plan[1])).toEqual({ by: 'timer', ms: 5000 });
		expect(itemAdvance(plan[2])).toEqual({ by: 'media' });
		expect(itemAdvance(plan[3])).toEqual({ by: 'none' });
	});
});
