// PROTOTYPE (#273): one shared audio element + analyser feeding every frame.
class Player {
	playing = $state(false);
	muted = $state(true);
	progress = $state(0);
	bins = new Uint8Array(1024);
	wave = new Uint8Array(2048);
	private el?: HTMLAudioElement;
	private analyser?: AnalyserNode;
	private gain?: GainNode;

	async toggle(src: string) {
		if (!this.el) {
			this.el = new Audio(src);
			this.el.loop = true;
			const ctx = new AudioContext();
			const source = ctx.createMediaElementSource(this.el);
			this.analyser = ctx.createAnalyser();
			this.analyser.fftSize = 2048;
			this.analyser.smoothingTimeConstant = 0.7;
			this.gain = ctx.createGain();
			this.gain.gain.value = this.muted ? 0 : 1;
			source.connect(this.analyser).connect(this.gain).connect(ctx.destination);
			this.el.addEventListener('timeupdate', () => {
				if (this.el) this.progress = this.el.currentTime / (this.el.duration || 1);
			});
		}
		if (this.playing) this.el.pause();
		else await this.el.play();
		this.playing = !this.el.paused;
	}

	toggleMute() {
		this.muted = !this.muted;
		if (this.gain) this.gain.gain.value = this.muted ? 0 : 1;
	}

	sample() {
		this.analyser?.getByteFrequencyData(this.bins);
		this.analyser?.getByteTimeDomainData(this.wave);
	}
}

export const player = new Player();
