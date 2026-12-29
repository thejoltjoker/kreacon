export type LiveReaction = { entryId: string; value: string };

const REACTION_QUEUE_MAX = 40;
const REACTION_QUEUE_TTL_MS = 3000;

export function parseLiveReaction(input: unknown): LiveReaction | null {
	if (typeof input !== 'object' || input == null) return null;
	const { entryId, value } = input as Record<string, unknown>;
	return typeof entryId === 'string' && typeof value === 'string' ? { entryId, value } : null;
}

export function createReactionQueue({ now = Date.now }: { now?: () => number } = {}) {
	let held: { reaction: LiveReaction; at: number }[] = [];
	return {
		push(reaction: LiveReaction) {
			held.push({ reaction, at: now() });
			if (held.length > REACTION_QUEUE_MAX) held = held.slice(-REACTION_QUEUE_MAX);
		},
		drain(limit = Infinity) {
			const cutoff = now() - REACTION_QUEUE_TTL_MS;
			const fresh = held.filter((h) => h.at >= cutoff);
			held = fresh.slice(limit);
			return fresh.slice(0, limit).map((h) => h.reaction);
		},
		clear() {
			held = [];
		}
	};
}
