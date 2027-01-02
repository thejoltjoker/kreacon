import { describe, expect, it } from 'vitest';
import {
	BAND_COUNT,
	advanceScene,
	bandLevels,
	createScene,
	ridgeHeightAt,
	starAlpha
} from './synthwaveScene';

const bins = (fill: number) => new Uint8Array(1024).fill(fill);

describe('synthwave scene', () => {
	it('reads 20 band levels between 0 and 1', () => {
		expect(bandLevels(bins(0))).toHaveLength(BAND_COUNT);
		expect(bandLevels(bins(0)).every((l) => l === 0)).toBe(true);
		expect(bandLevels(bins(255)).every((l) => l === 1)).toBe(true);
	});

	it('maps bass to the first band and treble to the last', () => {
		const loudBass = new Uint8Array(1024);
		loudBass.fill(255, 0, 4);
		const levels = bandLevels(loudBass);
		expect(levels[0]).toBeGreaterThan(0);
		expect(levels[BAND_COUNT - 1]).toBe(0);
	});

	it('raises the hills when the track is loud', () => {
		const quiet = createScene();
		const loud = createScene();
		for (let t = 0; t <= 2000; t += 16) {
			advanceScene(quiet, bins(0), t);
			advanceScene(loud, bins(255), t);
		}
		expect(Math.max(...loud.heights)).toBeGreaterThan(Math.max(...quiet.heights));
	});

	it('mirrors the ridge around the centre, treble in the middle and bass at the edges', () => {
		const scene = createScene();
		scene.heights.fill(0);
		scene.heights[0] = 10;
		scene.heights[BAND_COUNT - 1] = 40;
		expect(ridgeHeightAt(scene, 192 - 50)).toBeCloseTo(ridgeHeightAt(scene, 192 + 50));
		expect(ridgeHeightAt(scene, 192)).toBeGreaterThan(ridgeHeightAt(scene, 0));
	});

	it('scrolls the grid with the clock and faster on bass', () => {
		const calm = createScene();
		const bassy = createScene();
		const bassBins = new Uint8Array(1024);
		bassBins.fill(255, 0, 4);
		for (let t = 0; t <= 1000; t += 16) {
			advanceScene(calm, bins(0), t);
			advanceScene(bassy, bassBins, t);
		}
		expect(calm.phase).toBeGreaterThan(0);
		expect(bassy.phase).not.toBeCloseTo(calm.phase);
	});

	it('freezes when the clock does not advance', () => {
		const scene = createScene();
		advanceScene(scene, bins(200), 0);
		advanceScene(scene, bins(200), 500);
		const before = { phase: scene.phase, heights: [...scene.heights] };
		advanceScene(scene, bins(0), 500);
		expect(scene.phase).toBe(before.phase);
		expect(scene.heights).toEqual(before.heights);
	});

	it('twinkles stars as a function of the clock only', () => {
		const star = { x: 1, y: 1, a: 0.5, speed: 0.002, phase: 0 };
		expect(starAlpha(star, 1234)).toBe(starAlpha(star, 1234));
		expect(starAlpha(star, 0)).not.toBe(starAlpha(star, 400));
	});
});
