import { describe, expect, it } from 'vitest';
import { createReactionQueue } from './reactionQueue';

const r = (value: string) => ({ entryId: 'e1', value });

describe('reaction queue', () => {
	it('holds Reactions in arrival order and empties on drain', () => {
		const queue = createReactionQueue({ now: () => 0 });
		queue.push(r('a'));
		queue.push(r('b'));
		expect(queue.drain().map((x) => x.value)).toEqual(['a', 'b']);
		expect(queue.drain()).toEqual([]);
	});

	it('keeps at most 40, dropping the oldest', () => {
		const queue = createReactionQueue({ now: () => 0 });
		for (let i = 0; i < 45; i++) queue.push(r(String(i)));
		const drained = queue.drain();
		expect(drained).toHaveLength(40);
		expect(drained[0].value).toBe('5');
		expect(drained[39].value).toBe('44');
	});

	it('drops Reactions older than 3 s', () => {
		let t = 0;
		const queue = createReactionQueue({ now: () => t });
		queue.push(r('old'));
		t = 2000;
		queue.push(r('new'));
		t = 3500;
		expect(queue.drain().map((x) => x.value)).toEqual(['new']);
	});

	it('empties at each cut', () => {
		const queue = createReactionQueue({ now: () => 0 });
		queue.push(r('a'));
		queue.clear();
		expect(queue.drain()).toEqual([]);
	});
});
