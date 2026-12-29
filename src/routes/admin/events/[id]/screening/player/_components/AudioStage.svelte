<script lang="ts">
	import { onDestroy } from 'svelte';
	import SynthwaveViz from './SynthwaveViz.svelte';

	let {
		src,
		artworkUrl,
		paused = false,
		muted = false,
		onended,
		onfailed
	}: {
		src: string | null;
		/** Shown centred in front of the scene; null when the Entry has no Preview. */
		artworkUrl: string | null;
		/** Operator Pause: halts the audio element, which freezes the scene with it. */
		paused?: boolean;
		/** Blackout silences the audio. */
		muted?: boolean;
		onended: () => void;
		onfailed: () => void;
	} = $props();

	let audio = $state<HTMLAudioElement>();
	let progress = $state(0);
	let artFailed = $state(false);
	let context: AudioContext | undefined;
	let analyser: AnalyserNode | undefined;
	const bins = new Uint8Array(1024);

	function connect() {
		if (context) return;
		context = new AudioContext();
		analyser = context.createAnalyser();
		analyser.fftSize = 2048;
		analyser.smoothingTimeConstant = 0.7;
		context.createMediaElementSource(audio!).connect(analyser).connect(context.destination);
	}

	$effect(() => {
		if (!audio) return;
		if (paused) audio.pause();
		else void audio.play().catch(() => {});
	});

	function onplay() {
		connect();
		void context?.resume();
	}

	const getBins = () => {
		analyser?.getByteFrequencyData(bins);
		return bins;
	};
	// The audio element is the player clock: pausing it freezes the scene.
	const getClockMs = () => (audio ? audio.currentTime * 1000 : 0);

	onDestroy(() => void context?.close());
</script>

<div class="absolute inset-0 overflow-hidden bg-black">
	<SynthwaveViz class="absolute inset-0 h-full w-full" {getBins} {getClockMs} />
	{#if artworkUrl && !artFailed}
		<div class="absolute inset-0 flex items-center justify-center">
			<img
				src={artworkUrl}
				alt=""
				onerror={() => (artFailed = true)}
				class="h-[560px] w-auto max-w-[900px] rounded-lg object-contain shadow-2xl ring-1 ring-white/20"
			/>
		</div>
	{/if}
	<div class="absolute inset-x-0 bottom-0 h-2 bg-white/10">
		<div class="bg-squid-400 h-full" style:width="{progress * 100}%"></div>
	</div>
	{#if src}
		<audio
			bind:this={audio}
			{src}
			{muted}
			crossorigin="anonymous"
			autoplay
			{onplay}
			{onended}
			onerror={onfailed}
			ontimeupdate={() => (progress = audio!.currentTime / (audio!.duration || 1))}
		></audio>
	{/if}
</div>
