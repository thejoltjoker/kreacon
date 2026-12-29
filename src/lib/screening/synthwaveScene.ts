export const SCENE_W = 384;
export const SCENE_H = 197;
export const HORIZON = Math.round(SCENE_H * 0.6);
export const BAND_COUNT = 20;

const edge = (i: number) => Math.round(2 * 180 ** (i / BAND_COUNT));
const BANDS = Array.from({ length: BAND_COUNT }, (_, i) => [
	edge(i),
	Math.max(edge(i) + 1, edge(i + 1))
]);
const BASE = BANDS.map((_, i) => 4 + ((i * 7) % 5) * 1.6);

export type Star = { x: number; y: number; a: number; speed: number; phase: number };

export const STARS: Star[] = Array.from({ length: 22 }, (_, i) => ({
	x: (i * 97 + 13) % SCENE_W,
	y: (i * 53 + 7) % Math.round(HORIZON * 0.55),
	a: 0.2 + ((i * 37) % 5) / 10,
	speed: 0.0008 + (((i * 29) % 11) / 11) * 0.003,
	phase: (((i * 17) % 13) / 13) * Math.PI * 2
}));

export type Scene = {
	/** One height per band, index 0 is bass. */
	heights: number[];
	bass: number;
	/** Grid scroll position, 0 to 1. */
	phase: number;
	/** Last clock reading in ms, null before the first frame. */
	clockMs: number | null;
};

export function createScene(): Scene {
	return { heights: [...BASE], bass: 0, phase: 0, clockMs: null };
}

/** Average level 0 to 1 per band from the analyser's byte frequency bins. */
export function bandLevels(bins: Uint8Array): number[] {
	return BANDS.map(([lo, hi]) => {
		let sum = 0;
		for (let i = lo; i < hi; i++) sum += bins[i] ?? 0;
		return sum / (hi - lo) / 255;
	});
}

/**
 * Steps the scene to `clockMs`, the player clock. The scene only moves when the
 * clock does, so a paused player freezes it.
 */
export function advanceScene(scene: Scene, bins: Uint8Array, clockMs: number): void {
	const dt = scene.clockMs == null ? 0 : clockMs - scene.clockMs;
	if (scene.clockMs != null && dt <= 0) return;
	scene.clockMs = clockMs;
	const levels = bandLevels(bins);
	levels.forEach((level, i) => {
		const target = BASE[i] + level ** 1.4 * 24 * (0.5 + (1.3 * i) / (BAND_COUNT - 1));
		scene.heights[i] += (target - scene.heights[i]) * (0.12 + (0.28 * i) / (BAND_COUNT - 1));
	});
	scene.bass += (levels[0] - scene.bass) * 0.05;
	scene.phase = (scene.phase + dt * 0.0005 * (1 + scene.bass * 3)) % 1;
}

/** Ridge height in px above the horizon at canvas column x, mirrored around the centre. */
export function ridgeHeightAt(scene: Scene, x: number): number {
	const t = (1 - Math.abs(x - SCENE_W / 2) / (SCENE_W / 2)) * (scene.heights.length - 1);
	const i = Math.floor(t);
	const f = (1 - Math.cos((t - i) * Math.PI)) / 2;
	const a = scene.heights[i];
	const b = scene.heights[Math.min(i + 1, scene.heights.length - 1)];
	return a + (b - a) * f;
}

export function starAlpha(star: Star, clockMs: number): number {
	return star.a * (0.55 + 0.45 * Math.sin(clockMs * star.speed + star.phase));
}
