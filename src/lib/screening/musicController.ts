import type { ScreeningTrack } from './musicTracks';
import { fadeStep, nextTrackIndex } from './screeningMusic';

const MUSIC_FADE_MS = 1500;

export type MusicController = {
	/** Whether the current plan item wants music. Fades in or out; the track position is kept. */
	setWanted(wanted: boolean): void;
	/** Pause fades the music out, and un-pausing resumes it where it stopped. */
	setPaused(paused: boolean): void;
	destroy(): void;
};

export function createMusicController(
	tracks: Pick<ScreeningTrack, 'url'>[],
	fadeMs = MUSIC_FADE_MS
): MusicController {
	const audio = new Audio();
	audio.volume = 0;
	let trackIndex = 0;
	let wanted = false;
	let paused = false;
	let target = 0;
	let frame: number | null = null;
	let last = 0;
	let loaded = false;

	const load = () => {
		audio.src = tracks[trackIndex].url;
		loaded = true;
	};

	audio.addEventListener('ended', () => {
		trackIndex = nextTrackIndex(trackIndex, tracks.length);
		load();
		if (target > 0) void start();
	});

	const unlock = () => {
		removeEventListener('pointerdown', unlock);
		removeEventListener('keydown', unlock);
		if (target > 0) void start();
	};

	async function start() {
		if (!loaded) load();
		try {
			await audio.play();
		} catch {
			addEventListener('pointerdown', unlock, { once: true });
			addEventListener('keydown', unlock, { once: true });
		}
	}

	function tick(now: number) {
		audio.volume = fadeStep(audio.volume, target, now - last, fadeMs);
		last = now;
		if (audio.volume === target) {
			frame = null;
			if (target === 0) audio.pause();
			return;
		}
		frame = requestAnimationFrame(tick);
	}

	function apply() {
		target = tracks.length > 0 && wanted && !paused ? 1 : 0;
		if (target > 0 && audio.paused) void start();
		if (frame == null) {
			last = performance.now();
			frame = requestAnimationFrame(tick);
		}
	}

	return {
		setWanted(next) {
			wanted = next;
			apply();
		},
		setPaused(next) {
			paused = next;
			apply();
		},
		destroy() {
			if (frame != null) cancelAnimationFrame(frame);
			removeEventListener('pointerdown', unlock);
			removeEventListener('keydown', unlock);
			audio.pause();
			audio.removeAttribute('src');
		}
	};
}
