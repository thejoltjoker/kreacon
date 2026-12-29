import { OFF, type OnAirState } from '#lib/screening/onAir';
import { createBroadcaster } from '#lib/server/live/broadcaster';

const ON_AIR_TTL_MS = 60_000;
const SWEEP_MS = 5_000;

type Options = { now?: () => number; ttlMs?: number };

type Held = { state: OnAirState; reportedAt: number };

const same = (a: OnAirState, b: OnAirState) => JSON.stringify(a) === JSON.stringify(b);

export function createOnAirStore({ now = Date.now, ttlMs = ON_AIR_TTL_MS }: Options = {}) {
	const held = new Map<string, Held>();
	const broadcaster = createBroadcaster<OnAirState>();

	const live = (slug: string) => {
		const entry = held.get(slug);
		return entry != null && now() - entry.reportedAt < ttlMs ? entry.state : OFF;
	};

	return {
		get: live,
		report(slug: string, state: OnAirState) {
			const before = live(slug);
			if (state.kind === 'off') held.delete(slug);
			else held.set(slug, { state, reportedAt: now() });
			if (!same(before, state)) broadcaster.publish(slug, state);
		},
		subscribe: (slug: string, listener: (state: OnAirState) => void) =>
			broadcaster.subscribe(slug, listener),
		sweep() {
			for (const [slug, entry] of [...held]) {
				if (now() - entry.reportedAt < ttlMs) continue;
				held.delete(slug);
				broadcaster.publish(slug, OFF);
			}
		}
	};
}

export type OnAirStore = ReturnType<typeof createOnAirStore>;

let shared: OnAirStore | undefined;

export function getOnAirStore(): OnAirStore {
	if (shared == null) {
		shared = createOnAirStore();
		setInterval(() => shared?.sweep(), SWEEP_MS).unref();
	}
	return shared;
}
