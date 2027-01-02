import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from './buildScreeningPlan';
import {
	initialOperatorState,
	keyToCommand,
	PREVIOUS_RESTART_MS,
	reduceOperator,
	type OperatorCommand,
	type OperatorState
} from './operatorKeys';

const fixed = { rule: 'fixed', ms: 5000 } as const;
const card = (categoryIndex: number): ScreeningItem => ({
	kind: 'category-card',
	eventCategoryId: categoryIndex,
	categoryName: `C${categoryIndex}`,
	categoryIndex,
	categoryCount: 3,
	entryCount: 1,
	repeat: false,
	duration: fixed
});
const entry = (n: number): ScreeningItem => ({
	kind: 'entry',
	entryId: `e${n}`,
	title: 't',
	author: 'a',
	categoryName: 'c',
	n,
	total: 1,
	mediaType: 'video',
	mediaId: 'm',
	previewId: null,
	recordingId: null,
	duration: { rule: 'media' }
});

// 0 pre-show, 1 title, 2 card1, 3 entry, 4 card2, 5 entry, 6 card3, 7 entry,
// 8 hand-operated end, 9 card2 again, 10 entry, 11 outro
const plan: ScreeningItem[] = [
	{ kind: 'pre-show', duration: { rule: 'held' } },
	{ kind: 'title', duration: fixed },
	card(1),
	entry(1),
	card(2),
	entry(2),
	card(3),
	entry(3),
	{ kind: 'hand-operated-end', duration: { rule: 'manual' } },
	card(2),
	entry(4),
	{ kind: 'outro', duration: { rule: 'held' } }
];

const at = (index: number, extra: Partial<OperatorState> = {}): OperatorState => ({
	...initialOperatorState,
	index,
	...extra
});
const press = (state: OperatorState, command: OperatorCommand, elapsedMs = 0) =>
	reduceOperator(plan, state, command, elapsedMs);

const key = (code: string, mods: Partial<KeyboardEvent> = {}) =>
	keyToCommand({ code, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...mods });

describe('keyToCommand', () => {
	it('maps keys by code', () => {
		expect(key('Space')).toEqual({ type: 'toggle-pause' });
		expect(key('ArrowRight')).toEqual({ type: 'next' });
		expect(key('PageDown')).toEqual({ type: 'next' });
		expect(key('ArrowLeft')).toEqual({ type: 'previous' });
		expect(key('PageUp')).toEqual({ type: 'previous' });
		expect(key('KeyB')).toEqual({ type: 'toggle-blackout' });
		expect(key('Period')).toEqual({ type: 'toggle-blackout' });
		expect(key('Enter')).toEqual({ type: 'next' });
	});

	it('maps Shift with arrows and paging to Category steps', () => {
		expect(key('ArrowRight', { shiftKey: true })).toEqual({ type: 'next-category' });
		expect(key('PageDown', { shiftKey: true })).toEqual({ type: 'next-category' });
		expect(key('ArrowLeft', { shiftKey: true })).toEqual({ type: 'previous-category' });
		expect(key('PageUp', { shiftKey: true })).toEqual({ type: 'previous-category' });
	});

	it('maps the digit row to Categories 1 to 20', () => {
		expect(key('Digit1')).toEqual({ type: 'category', n: 1 });
		expect(key('Digit9')).toEqual({ type: 'category', n: 9 });
		expect(key('Digit0')).toEqual({ type: 'category', n: 10 });
		expect(key('Digit1', { shiftKey: true })).toEqual({ type: 'category', n: 11 });
		expect(key('Digit0', { shiftKey: true })).toEqual({ type: 'category', n: 20 });
	});

	it('ignores other keys and browser shortcuts', () => {
		expect(key('KeyX')).toBeNull();
		expect(key('KeyB', { metaKey: true })).toBeNull();
		expect(key('ArrowRight', { altKey: true })).toBeNull();
		expect(key('Digit2', { ctrlKey: true })).toBeNull();
	});
});

describe('reduceOperator', () => {
	it('starts from the pre-show with Next or Space, and ignores the rest', () => {
		expect(press(at(0), { type: 'next' }).index).toBe(1);
		expect(press(at(0), { type: 'toggle-pause' })).toEqual(at(1));
		expect(press(at(0), { type: 'category', n: 2 })).toEqual(at(0));
		expect(press(at(0), { type: 'toggle-blackout' })).toEqual(at(0));
	});

	it('toggles pause and blackout without moving', () => {
		const paused = press(at(3), { type: 'toggle-pause' });
		expect(paused).toEqual(at(3, { paused: true }));
		expect(press(paused, { type: 'toggle-pause' })).toEqual(at(3));
		const dark = press(at(3), { type: 'toggle-blackout' });
		expect(dark).toEqual(at(3, { blackout: true }));
		expect(press(dark, { type: 'toggle-blackout' })).toEqual(at(3));
	});

	it('goes to the next item and stays on the outro', () => {
		expect(press(at(3), { type: 'next' }).index).toBe(4);
		expect(press(at(11), { type: 'next' }).index).toBe(11);
	});

	it('Previous restarts an item more than the threshold in', () => {
		const restarted = press(at(5), { type: 'previous' }, PREVIOUS_RESTART_MS + 1);
		expect(restarted.index).toBe(5);
		expect(restarted.epoch).toBe(1);
	});

	it('Previous goes back one item when at or under the threshold', () => {
		expect(press(at(5), { type: 'previous' }, PREVIOUS_RESTART_MS).index).toBe(4);
		expect(press(at(5), { type: 'previous' }, 0).epoch).toBe(0);
	});

	it('Previous never goes back to the pre-show', () => {
		const result = press(at(1), { type: 'previous' }, 0);
		expect(result.index).toBe(1);
		expect(press(at(0), { type: 'previous' }, 9999).index).toBe(0);
	});

	it('jumps to a Category card by number in Screening order', () => {
		expect(press(at(7), { type: 'category', n: 2 }).index).toBe(4);
		expect(press(at(2), { type: 'category', n: 3 }).index).toBe(6);
		expect(press(at(2), { type: 'category', n: 4 }).index).toBe(2);
	});

	it('jumping to the Category already on its card restarts it', () => {
		const result = press(at(4), { type: 'category', n: 2 });
		expect(result.index).toBe(4);
		expect(result.epoch).toBe(1);
	});

	it('Shift+Next goes to the next Category card', () => {
		expect(press(at(1), { type: 'next-category' }).index).toBe(2);
		expect(press(at(3), { type: 'next-category' }).index).toBe(4);
		expect(press(at(4), { type: 'next-category' }).index).toBe(6);
	});

	it('Shift+Next from the last Category goes to the hand-operated end', () => {
		expect(press(at(6), { type: 'next-category' }).index).toBe(8);
		expect(press(at(7), { type: 'next-category' }).index).toBe(8);
	});

	it('Shift+Next does nothing inside the hand-operated end or on the outro', () => {
		expect(press(at(8), { type: 'next-category' })).toEqual(at(8));
		expect(press(at(9), { type: 'next-category' })).toEqual(at(9));
		expect(press(at(11), { type: 'next-category' })).toEqual(at(11));
	});

	it('Shift+Next goes to the outro when there is no hand-operated end', () => {
		const short = plan.slice(0, 8).concat(plan[11]);
		expect(reduceOperator(short, at(6), { type: 'next-category' }, 0).index).toBe(8);
	});

	it('Shift+Previous goes to the current Category card if past it, else the previous', () => {
		expect(press(at(5), { type: 'previous-category' }).index).toBe(4);
		expect(press(at(4), { type: 'previous-category' }).index).toBe(2);
		expect(press(at(7), { type: 'previous-category' }).index).toBe(6);
		expect(press(at(2), { type: 'previous-category' }).index).toBe(2);
	});

	it('Shift+Previous from the hand-operated end goes to the last main Category card', () => {
		expect(press(at(8), { type: 'previous-category' }).index).toBe(6);
		expect(press(at(10), { type: 'previous-category' }).index).toBe(9);
	});
});
