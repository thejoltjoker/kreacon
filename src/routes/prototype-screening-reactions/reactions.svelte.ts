// PROTOTYPE (#293): a fake Reaction feed for the big screen, throw away.
// Mirrors the real rule: one Reaction per User per Entry (primary key user + entry), so a
// second Reaction from the same User replaces the first, and the same emoji again is a no-op.
// Everything runs on the player clock, so pausing the Screening freezes the overlay too.

const WEIGHTED: [string, number][] = [
	['🔥', 30],
	['👏', 20],
	['😍', 15],
	['🎉', 10],
	['🤯', 8],
	['💯', 7],
	['😂', 5],
	['🚀', 3]
];
const RARE = ['🦑', '👾', '🫠', '🥹', '💀', '🌈', '🍕', '🐸'];
const USERS = 400;

function pickEmoji() {
	if (Math.random() < 0.04) return RARE[Math.floor(Math.random() * RARE.length)];
	const total = WEIGHTED.reduce((s, [, w]) => s + w, 0);
	let r = Math.random() * total;
	for (const [e, w] of WEIGHTED) if ((r -= w) < 0) return e;
	return '🔥';
}

export type Sprite = { id: number; emoji: string; at: number; seed: number };

class Feed {
	/** Arrivals per second from the companion. */
	rate = $state(4);
	/** Throttle: at most this many new sprites per second reach the screen. */
	maxPerSec = $state(8);
	/** Throttle: at most this many sprites on screen at once. */
	maxAlive = $state(24);
	/** How long one sprite lives, in player ms. */
	life = 2600;

	/** entryId → emoji → count (the stored truth, after replacement). */
	tallies = $state<Record<string, Record<string, number>>>({});
	/** emoji → player-clock times of recent arrivals for the current Entry (for meters). */
	recent = $state<Record<string, number[]>>({});
	/** emoji → player-clock time of its last bump (for tally pops). */
	bumped = $state<Record<string, number>>({});
	/** emoji → player-clock time it first appeared for this Entry. */
	firstSeen = $state<Record<string, number>>({});
	sprites = $state<Sprite[]>([]);

	stats = $state({ arrived: 0, replaced: 0, ignored: 0, shown: 0, dropped: 0 });

	private votes = new Map<string, Map<number, string>>();
	private carry = 0;
	private pending = 0;
	private bucket = 0;
	private nextId = 0;
	private entryId = $state<string | null>(null);

	/** Reset the per-Entry view when the screen moves to another Entry. */
	focus(entryId: string | null, clock: number) {
		if (entryId === this.entryId) return;
		this.entryId = entryId;
		this.sprites = [];
		this.recent = {};
		this.bumped = {};
		this.firstSeen = {};
		for (const e of Object.keys(this.tallies[entryId ?? ''] ?? {})) this.firstSeen[e] = clock - 1e4;
	}

	burst(n = 300) {
		this.pending += n;
	}

	/** Advance by `dt` player ms. Arrivals keep counting while paused (phones don't stop). */
	tick(dt: number, clock: number, running: boolean, visible: boolean) {
		const id = this.entryId;
		if (!id) return;
		this.carry += (this.rate * dt) / 1000;
		let n = Math.floor(this.carry);
		this.carry -= n;
		const fromBurst = Math.min(this.pending, Math.ceil((300 * dt) / 1000));
		this.pending -= fromBurst;
		n += fromBurst;
		this.bucket = Math.min(this.maxPerSec, this.bucket + (this.maxPerSec * dt) / 1000);
		for (let i = 0; i < n; i++) this.arrive(id, clock, running && visible);
		if (running) this.sprites = this.sprites.filter((s) => clock - s.at < this.life);
		for (const e of Object.keys(this.recent))
			this.recent[e] = this.recent[e].filter((at) => clock - at < 6000);
	}

	private arrive(entryId: string, clock: number, show: boolean) {
		this.stats.arrived++;
		const user = Math.floor(Math.random() * USERS);
		const emoji = pickEmoji();
		const byUser = this.votes.get(entryId) ?? new Map<number, string>();
		this.votes.set(entryId, byUser);
		const prev = byUser.get(user);
		if (prev === emoji) {
			this.stats.ignored++;
			return;
		}
		// Read back through the proxy: `??=` returns the raw object, which isn't reactive.
		if (!this.tallies[entryId]) this.tallies[entryId] = {};
		const tally = this.tallies[entryId];
		if (prev) {
			this.stats.replaced++;
			tally[prev]--;
			if (tally[prev] <= 0) delete tally[prev];
		}
		byUser.set(user, emoji);
		tally[emoji] = (tally[emoji] ?? 0) + 1;
		this.firstSeen[emoji] ??= clock;
		if (!this.recent[emoji]) this.recent[emoji] = [];
		this.recent[emoji].push(clock);
		if (!show) return;
		this.bumped[emoji] = clock;
		if (this.bucket >= 1 && this.sprites.length < this.maxAlive) {
			this.bucket--;
			this.stats.shown++;
			this.sprites.push({ id: this.nextId++, emoji, at: clock, seed: Math.random() });
		} else this.stats.dropped++;
	}

	/** Emoji for the current Entry, most-reacted first. */
	top(k: number) {
		const tally = this.tallies[this.entryId ?? ''] ?? {};
		return Object.entries(tally)
			.sort((a, b) => b[1] - a[1])
			.slice(0, k);
	}

	total() {
		return Object.values(this.tallies[this.entryId ?? ''] ?? {}).reduce((s, n) => s + n, 0);
	}

	/** 0..1 activity level for an emoji, decaying with a ~1.2 s half-life. */
	level(emoji: string, clock: number) {
		const e = (this.recent[emoji] ?? []).reduce(
			(s, at) => s + Math.pow(0.5, (clock - at) / 1200),
			0
		);
		return Math.min(1, Math.log2(1 + e) / 4);
	}
}

export const feed = new Feed();
