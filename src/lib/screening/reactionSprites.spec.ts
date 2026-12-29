import { describe, expect, it } from 'vitest';
import { createReactionQueue } from './reactionQueue';
import {
	SPRITE_CAP,
	SPRITE_RATE_PER_SEC,
	barShards,
	barSpritePosition,
	cardSpritePosition,
	createSpriteField,
	laneOf
} from './reactionSprites';

function setup(lifeMs = 2600) {
	let t = 0;
	const queue = createReactionQueue({ now: () => t });
	const field = createSpriteField({ now: () => t, lifeMs });
	const push = (n: number, entryId = 'e1') => {
		for (let i = 0; i < n; i++) queue.push({ entryId, value: '🔥' });
	};
	return {
		queue,
		field,
		push,
		advance: (ms: number) => (t += ms)
	};
}

describe('sprite field', () => {
	it('releases Reactions at 8 sprites a second', () => {
		const s = setup();
		s.push(40);
		s.field.step(s.queue, 'e1');
		let seen = s.field.step(s.queue, 'e1').length;
		for (let i = 0; i < 10; i++) {
			s.advance(100);
			seen = s.field.step(s.queue, 'e1').length;
		}
		expect(SPRITE_RATE_PER_SEC).toBe(8);
		expect(seen).toBeGreaterThanOrEqual(8);
		expect(seen).toBeLessThanOrEqual(10);
	});

	it('does not release a burst all at once', () => {
		const s = setup();
		s.push(40);
		expect(s.field.step(s.queue, 'e1').length).toBeLessThanOrEqual(2);
	});

	it('never shows more than 24 at once', () => {
		const s = setup(60_000);
		for (let i = 0; i < 100; i++) {
			s.push(5);
			s.advance(100);
			expect(s.field.step(s.queue, 'e1').length).toBeLessThanOrEqual(SPRITE_CAP);
		}
		expect(SPRITE_CAP).toBe(24);
	});

	it('retires sprites after their life, freeing room', () => {
		const s = setup(1000);
		s.push(1);
		s.advance(125);
		expect(s.field.step(s.queue, 'e1')).toHaveLength(1);
		s.advance(1200);
		expect(s.field.step(s.queue, 'e1')).toHaveLength(0);
	});

	it('stands still while the clock stands still', () => {
		const s = setup();
		s.push(40);
		s.advance(500);
		const before = s.field.step(s.queue, 'e1').length;
		expect(s.field.step(s.queue, 'e1').length).toBe(before);
		expect(s.field.step(s.queue, 'e1').length).toBe(before);
	});

	it('ignores Reactions for another Entry', () => {
		const s = setup();
		s.push(5, 'other');
		s.advance(500);
		expect(s.field.step(s.queue, 'e1')).toHaveLength(0);
	});

	it('gives each sprite its own id and keeps its birth time', () => {
		const s = setup();
		s.push(3);
		s.advance(500);
		const first = s.field.step(s.queue, 'e1');
		expect(new Set(first.map((x) => x.id)).size).toBe(first.length);
		s.advance(100);
		const later = s.field.step(s.queue, 'e1');
		for (const x of first) expect(later.find((y) => y.id === x.id)?.at).toBe(x.at);
	});
});

describe('lane assignment', () => {
	it('is deterministic and within 0..1', () => {
		for (let id = 0; id < 100; id++) {
			expect(laneOf(id)).toBe(laneOf(id));
			expect(laneOf(id)).toBeGreaterThanOrEqual(0);
			expect(laneOf(id)).toBeLessThan(1);
		}
	});

	it('spreads consecutive sprites across the lane', () => {
		const lanes = Array.from({ length: 8 }, (_, id) => laneOf(id)).sort((a, b) => a - b);
		for (let i = 1; i < lanes.length; i++) expect(lanes[i] - lanes[i - 1]).toBeGreaterThan(0.05);
	});
});

describe('sprite positions', () => {
	it('keeps card sprites in the right-edge lane, off the QR rail, in 8px steps', () => {
		for (let age = 0; age <= 2600; age += 40) {
			for (const lane of [0, 0.3, 0.7, 0.99]) {
				const p = cardSpritePosition(lane, age);
				expect(p.x).toBeGreaterThanOrEqual(1600);
				expect(p.x).toBeLessThanOrEqual(1920 - 64);
				expect(p.x % 8).toBe(0);
				expect(p.y % 8).toBe(0);
			}
		}
	});

	it('rises over about 2.6 s and vanishes near the top', () => {
		const start = cardSpritePosition(0.5, 0);
		const mid = cardSpritePosition(0.5, 1300);
		const end = cardSpritePosition(0.5, 2600);
		expect(mid.y).toBeLessThan(start.y);
		expect(end.y).toBeLessThan(mid.y);
		expect(start.visible).toBe(true);
		expect(end.visible).toBe(false);
	});

	it('moves in ~12 fps steps, not every frame', () => {
		expect(cardSpritePosition(0.5, 1000)).toEqual(cardSpritePosition(0.5, 1030));
	});

	it('keeps bar sprites inside the 360px slot and pops them at its top edge', () => {
		for (let age = 0; age <= 900; age += 40) {
			for (const lane of [0, 0.5, 0.99]) {
				const p = barSpritePosition(lane, age);
				expect(p.x).toBeGreaterThanOrEqual(0);
				expect(p.x + 40).toBeLessThanOrEqual(360);
				expect(p.y).toBeGreaterThanOrEqual(0);
			}
		}
		expect(barSpritePosition(0.5, 0).popped).toBe(false);
		expect(barSpritePosition(0.5, 600).y).toBeLessThan(barSpritePosition(0.5, 0).y);
		expect(barSpritePosition(0.5, 899).popped).toBe(true);
	});

	it('breaks into alternating squid and bubblegum shards that stay in the slot', () => {
		const shards = barShards(barSpritePosition(0.5, 899));
		expect(shards.length).toBeGreaterThanOrEqual(3);
		expect(new Set(shards.map((x) => x.tone))).toEqual(new Set(['squid', 'bubblegum']));
		for (const sh of shards) {
			expect(sh.x).toBeGreaterThanOrEqual(0);
			expect(sh.x + 8).toBeLessThanOrEqual(360);
			expect(sh.y).toBeGreaterThanOrEqual(0);
		}
	});
});
