/** The clock of the item on screen: a timer that can pause, and how long the item has played. */
export function createItemClock() {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let total: number | null = null;
	let onElapsed: () => void = () => {};
	let playedMs = 0;
	let runningSince: number | null = null;

	const clear = () => {
		clearTimeout(timer);
		timer = undefined;
	};

	function arm() {
		clear();
		runningSince = Date.now();
		if (total != null) timer = setTimeout(onElapsed, Math.max(total - playedMs, 0));
	}

	return {
		begin(ms: number | null, callback: () => void, paused: boolean) {
			clear();
			total = ms;
			onElapsed = callback;
			playedMs = 0;
			runningSince = null;
			if (!paused) arm();
		},
		pause() {
			if (runningSince == null) return;
			playedMs += Date.now() - runningSince;
			runningSince = null;
			clear();
		},
		resume() {
			if (runningSince == null) arm();
		},
		elapsedMs: () => playedMs + (runningSince == null ? 0 : Date.now() - runningSince),
		stop() {
			clear();
			runningSince = null;
		}
	};
}
