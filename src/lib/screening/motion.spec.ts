import { describe, expect, it } from 'vitest';
import { CUT_OUT_MS, corruptBlocks, countAt, cutTiles, motionAt, splitWords } from './motion';

describe('motionAt', () => {
	it('is not outgoing early in a timed item and reports progress', () => {
		const m = motionAt(1000, 5000);
		expect(m).toEqual({ t: 1000, out: false, durationMs: 5000, progress: 0.2 });
	});

	it('goes outgoing for the last 400 ms of a timed item', () => {
		expect(CUT_OUT_MS).toBe(400);
		expect(motionAt(4599, 5000).out).toBe(false);
		expect(motionAt(4601, 5000).out).toBe(true);
	});

	it('caps progress at 1', () => {
		expect(motionAt(9000, 5000).progress).toBe(1);
	});

	it('has no progress and never goes outgoing when the item holds until Next', () => {
		const m = motionAt(60000, null);
		expect(m.out).toBe(false);
		expect(m.progress).toBeNull();
	});
});

describe('countAt', () => {
	it('starts at 0, ticks up and rests on the total', () => {
		expect(countAt(0, 12)).toBe(0);
		expect(countAt(700, 12)).toBe(0);
		const mid = countAt(1150, 12);
		expect(mid).toBeGreaterThan(0);
		expect(mid).toBeLessThan(12);
		expect(countAt(1600, 12)).toBe(12);
		expect(countAt(99999, 12)).toBe(12);
	});
});

describe('cutTiles', () => {
	it('covers a 16 by 9 grid with delays inside the cut and some bubblegum sprinkle', () => {
		const tiles = cutTiles();
		expect(tiles).toHaveLength(144);
		expect(Math.max(...tiles.map((t) => t.delayMs))).toBeLessThanOrEqual(360);
		const pink = tiles.filter((t) => t.pink).length;
		expect(pink).toBeGreaterThan(0);
		expect(pink).toBeLessThan(72);
	});

	it('is deterministic', () => {
		expect(cutTiles()).toEqual(cutTiles());
	});
});

describe('corruptBlocks', () => {
	it('snaps blocks to the 40px grid, deterministically', () => {
		const blocks = corruptBlocks();
		expect(blocks).toHaveLength(9);
		for (const b of blocks) {
			expect(b.x % 40).toBe(0);
			expect(b.y % 40).toBe(0);
			expect(b.w % 40).toBe(0);
			expect(b.h % 40).toBe(0);
		}
		expect(corruptBlocks()).toEqual(blocks);
	});
});

describe('splitWords', () => {
	it('splits on whitespace and drops empties', () => {
		expect(splitWords(' Freestyle  Graphics ')).toEqual(['Freestyle', 'Graphics']);
	});
});
