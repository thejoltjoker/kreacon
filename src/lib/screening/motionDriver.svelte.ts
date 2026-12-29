import { motionAt, type CardMotion } from './motion';

type Options = {
	clock: { elapsedMs(): number };
	/** The element holding the cards: its animations freeze with Pause. */
	root: () => HTMLElement | undefined;
	paused: () => boolean;
	durationMs: () => number | null;
	/** Changes whenever a new item (or a restart) mounts, so a stale reading is never shown. */
	itemKey: () => string;
};

/**
 * Drives all card motion from the item clock. `motion` follows the clock frame by frame, and every
 * CSS animation under the root pauses and resumes with the operator's Pause.
 */
export function createMotionDriver({ clock, root, paused, durationMs, itemKey }: Options) {
	let elapsed = $state(0);
	let elapsedKey = $state('');
	const frozen = new WeakSet<Animation>();

	function syncAnimations(pause: boolean) {
		for (const animation of root()?.getAnimations({ subtree: true }) ?? []) {
			if (pause && animation.playState === 'running') {
				animation.pause();
				frozen.add(animation);
			} else if (!pause && frozen.has(animation)) {
				frozen.delete(animation);
				animation.play();
			}
		}
	}

	$effect(() => {
		let raf = requestAnimationFrame(function tick() {
			elapsed = clock.elapsedMs();
			elapsedKey = itemKey();
			syncAnimations(paused());
			raf = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(raf);
	});

	return {
		get motion(): CardMotion {
			return motionAt(elapsedKey === itemKey() ? elapsed : 0, durationMs());
		}
	};
}
