/** How long the outgoing cut of a timed card runs before the item ends. */
export const CUT_OUT_MS = 400;

const COUNT_START_MS = 700;
const COUNT_TICK_MS = 900;

/** What a card needs to move. Cards given no motion render their static resting frame. */
export type CardMotion = {
	/** Item clock, in ms. Frozen while paused. */
	t: number;
	out: boolean;
	/** Null when the item holds until Next. */
	durationMs: number | null;
	/** 0..1, null when the item holds until Next. */
	progress: number | null;
};

export function motionAt(elapsedMs: number, durationMs: number | null): CardMotion {
	if (durationMs == null) return { t: elapsedMs, out: false, durationMs, progress: null };
	return {
		t: elapsedMs,
		out: elapsedMs > durationMs - CUT_OUT_MS,
		durationMs,
		progress: Math.min(1, Math.max(0, elapsedMs / durationMs))
	};
}

const easeOut = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

/** The Entry count on a Category card: 0, then ticking up to the total. */
export function countAt(t: number, total: number) {
	return Math.round(easeOut((t - COUNT_START_MS) / COUNT_TICK_MS) * total);
}

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);

/** Deterministic 0..1 noise so paused frames don't flicker. */
const hash = (n: number) => ((Math.imul(n + 1, 2654435761) >>> 0) % 10007) / 10007;

const COLS = 16;
const ROWS = 9;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const CUT_GRID = { cols: COLS, rows: ROWS };

/** 120px tiles in Bayer-dither order, mostly squid with a sprinkle of bubblegum. */
export function cutTiles() {
	return Array.from({ length: COLS * ROWS }, (_, i) => {
		const c = i % COLS;
		const r = Math.floor(i / COLS);
		const dither = BAYER[(r % 4) * 4 + (c % 4)] / 16;
		return { delayMs: Math.round(((c / COLS) * 0.55 + dither * 0.45) * 360), pink: dither < 0.25 };
	});
}

const PAIRS = [
	['squid-600', 'bubblegum-500'],
	['shade-950', 'squid-400'],
	['bubblegum-700', 'shade-50']
] as const;

/** Checkerboard blocks on a 40px grid that flash during a cut. */
export function corruptBlocks() {
	return Array.from({ length: 9 }, (_, i) => ({
		x: Math.floor(hash(i * 11) * 44) * 40,
		y: Math.floor(hash(i * 23) * 25) * 40,
		w: (1 + Math.floor(hash(i * 31) * 5)) * 40,
		h: (1 + Math.floor(hash(i * 47) * 2)) * 40,
		delayMs: Math.floor(hash(i * 59) * 6) * 40,
		pair: PAIRS[i % PAIRS.length]
	}));
}
