type Options = { perSecond?: number; now?: () => number };

const PRUNE_ABOVE = 1000;

export function createThrottle({ perSecond = 5, now = Date.now }: Options = {}) {
	const buckets = new Map<string, { tokens: number; at: number }>();

	const refilled = (bucket: { tokens: number; at: number }, at: number) =>
		Math.min(perSecond, bucket.tokens + ((at - bucket.at) / 1000) * perSecond);

	return {
		allow(key: string) {
			const at = now();
			if (buckets.size > PRUNE_ABOVE) {
				for (const [k, b] of buckets) if (refilled(b, at) >= perSecond) buckets.delete(k);
			}
			const held = buckets.get(key);
			const tokens = held == null ? perSecond : refilled(held, at);
			if (tokens < 1) {
				buckets.set(key, { tokens, at });
				return false;
			}
			buckets.set(key, { tokens: tokens - 1, at });
			return true;
		}
	};
}
