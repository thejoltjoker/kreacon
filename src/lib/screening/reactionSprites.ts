import type { LiveReaction } from './reactionQueue';

export const SPRITE_RATE_PER_SEC = 8;
export const SPRITE_CAP = 24;
export const CARD_SPRITE_LIFE_MS = 2600;
export const BAR_SPRITE_LIFE_MS = 900;

const SPRITE_COST_MS = 1000 / SPRITE_RATE_PER_SEC;
const CREDIT_CAP_MS = SPRITE_COST_MS * 2;
const STEP_MS = 83;
const STEP_PX = 8;
const GOLDEN = 0.618034;

/** Where the big screen takes its Reactions from, and the clock the sprites move on. */
export type ReactionFeed = {
	queue: { drain(limit: number): LiveReaction[] };
	elapsedMs: () => number;
};

export type Sprite = { id: number; emoji: string; at: number };

type SpriteFieldOptions = {
	/** The item clock: it stands still while the Screening is paused, and so does the field. */
	now: () => number;
	lifeMs: number;
};

export function createSpriteField({ now, lifeMs }: SpriteFieldOptions) {
	let sprites: Sprite[] = [];
	let nextId = 0;
	let lastAt = now();
	let creditMs = 0;
	return {
		step(queue: { drain(limit: number): LiveReaction[] }, entryId: string): Sprite[] {
			const at = now();
			creditMs = Math.min(CREDIT_CAP_MS, creditMs + Math.max(0, at - lastAt));
			lastAt = at;
			sprites = sprites.filter((sprite) => at - sprite.at < lifeMs);
			const room = Math.min(Math.floor(creditMs / SPRITE_COST_MS), SPRITE_CAP - sprites.length);
			if (room > 0) {
				const taken = queue.drain(room);
				creditMs -= taken.length * SPRITE_COST_MS;
				for (const reaction of taken) {
					if (reaction.entryId === entryId) {
						sprites.push({ id: nextId++, emoji: reaction.value, at });
					}
				}
			}
			return sprites;
		}
	};
}

export function laneOf(id: number) {
	return (id * GOLDEN) % 1;
}

const snap = (v: number) => Math.round(v / STEP_PX) * STEP_PX;
const stepped = (ageMs: number) => Math.floor(ageMs / STEP_MS) * STEP_MS;

export function cardSpritePosition(lane: number, ageMs: number) {
	const p = Math.min(1, stepped(ageMs) / CARD_SPRITE_LIFE_MS);
	return {
		x: snap(1640 + lane * 120 + Math.sin(p * 9 + lane * 20) * 32),
		y: snap(1008 - p * 900),
		size: 64 + Math.floor(lane * 3) * 16,
		visible: p <= 0.85
	};
}

const BAR_RISE_SHARE = 0.7;

export function barSpritePosition(lane: number, ageMs: number) {
	const p = Math.min(1, stepped(ageMs) / BAR_SPRITE_LIFE_MS);
	const rise = Math.min(1, p / BAR_RISE_SHARE);
	return {
		x: snap(16 + lane * 280 + Math.sin(p * 7 + lane * 20) * 12),
		y: snap(96 - rise * 80),
		popped: p >= BAR_RISE_SHARE
	};
}

const SHARD_OFFSETS = [
	[-16, -8],
	[16, -8],
	[-8, 8],
	[8, 8],
	[0, -16]
];

export function barShards({ x }: { x: number }) {
	return SHARD_OFFSETS.map(([dx, dy], i) => ({
		x: x + 16 + dx * 1.5,
		y: 8 + Math.max(0, dy),
		tone: i % 2 ? ('bubblegum' as const) : ('squid' as const)
	}));
}
