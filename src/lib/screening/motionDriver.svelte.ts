import { motionAt, type CardMotion } from './motion';

type Options = {
	clock: { elapsedMs(): number };
	root: () => HTMLElement | undefined;
	paused: () => boolean;
	durationMs: () => number | null;
	itemKey: () => string;
};

export function createMotionDriver({ clock, root, paused, durationMs, itemKey }: Options) {
	let elapsed = $state(0);
	let elapsedKey = $state('');
	const frozen = new WeakSet<Animation>();

	function syncAnimation(animation: Animation, pause: boolean) {
		if (pause && animation.playState === 'running') {
			animation.pause();
			frozen.add(animation);
		} else if (!pause && frozen.has(animation)) {
			frozen.delete(animation);
			animation.play();
		}
	}

	function syncAnimations(pause: boolean) {
		for (const animation of root()?.getAnimations({ subtree: true }) ?? []) {
			syncAnimation(animation, pause);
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
