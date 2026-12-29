import type { OnAirState } from '#lib/screening/onAir';
import type { LiveReaction } from '#lib/screening/reactionQueue';
import { createBroadcaster } from './broadcaster';
import { getOnAirStore } from '#lib/server/screening/onAirStore';
import { createThrottle } from './throttle';

type Options = {
	onAir: { get: (slug: string) => OnAirState };
	throttle: { allow: (userId: string) => boolean };
};

export type ReactionTap = { slug: string; userId: string; entryId: string; value: string };

export function createReactionRelay({ onAir, throttle }: Options) {
	const broadcaster = createBroadcaster<LiveReaction>();
	return {
		relay({ slug, userId, entryId, value }: ReactionTap) {
			const state = onAir.get(slug);
			if (state.kind !== 'entry' || state.entryId !== entryId) return false;
			if (!throttle.allow(userId)) return false;
			broadcaster.publish(slug, { entryId, value });
			return true;
		},
		subscribe: (slug: string, listener: (reaction: LiveReaction) => void) =>
			broadcaster.subscribe(slug, listener)
	};
}

export type ReactionRelay = ReturnType<typeof createReactionRelay>;

let shared: ReactionRelay | undefined;

export function getReactionRelay(): ReactionRelay {
	shared ??= createReactionRelay({ onAir: getOnAirStore(), throttle: createThrottle() });
	return shared;
}
