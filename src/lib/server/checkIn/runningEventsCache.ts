import type { CheckInEvent } from './decideCheckIn';

export function createRunningEventsCache({
	load,
	ttlMs,
	clock = Date.now
}: {
	load: () => Promise<CheckInEvent[]>;
	ttlMs: number;
	clock?: () => number;
}) {
	let events: CheckInEvent[] | null = null;
	let loadedAt = 0;
	let pending: Promise<CheckInEvent[]> | null = null;
	let generation = 0;

	async function get(): Promise<CheckInEvent[]> {
		if (events && clock() - loadedAt < ttlMs) return events;
		if (pending) return pending;
		const startedIn = generation;
		pending = load()
			.then((loaded) => {
				if (startedIn === generation) {
					events = loaded;
					loadedAt = clock();
				}
				return loaded;
			})
			.finally(() => {
				pending = null;
			});
		return pending;
	}

	function invalidate() {
		generation += 1;
		events = null;
		pending = null;
	}

	return { get, invalidate };
}
