<script lang="ts">
	import type { MediaType } from '#lib/types/mediaTypes';
	import Backdrop from './Backdrop.svelte';

	let {
		mediaType,
		mediaUrl,
		recordingUrl,
		previewUrl,
		paused = false,
		muted = false,
		onended,
		onfailed
	}: {
		mediaType: MediaType;
		mediaUrl: string | null;
		recordingUrl: string | null;
		previewUrl: string;
		paused?: boolean;
		muted?: boolean;
		onended: () => void;
		onfailed: () => void;
	} = $props();

	let video = $state<HTMLVideoElement>();
	let audio = $state<HTMLAudioElement>();

	$effect(() => {
		for (const element of [video, audio]) {
			if (!element) continue;
			if (paused) element.pause();
			else void element.play().catch(() => {});
		}
	});

	const videoUrl = $derived(
		mediaType === 'video' ? mediaUrl : mediaType === 'archive' ? recordingUrl : null
	);
</script>

<div class="absolute inset-0 flex items-center justify-center bg-black">
	{#if videoUrl}
		<video
			bind:this={video}
			{muted}
			src={videoUrl}
			autoplay
			playsinline
			{onended}
			onerror={onfailed}
			class="h-full w-full object-contain"
		></video>
	{:else if mediaType === 'image' && mediaUrl}
		<img src={mediaUrl} alt="" class="h-full w-full object-contain" />
	{:else if mediaType === 'audio'}
		<img src={previewUrl} alt="" class="h-full w-full object-contain" />
		{#if mediaUrl}
			<audio bind:this={audio} {muted} src={mediaUrl} autoplay {onended} onerror={onfailed}></audio>
		{/if}
	{:else}
		<Backdrop src={previewUrl} blur={0} opacity={0.9} />
	{/if}
</div>
