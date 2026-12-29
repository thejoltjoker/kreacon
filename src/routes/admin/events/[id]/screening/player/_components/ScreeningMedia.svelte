<script lang="ts">
	import type { MediaType } from '#lib/types/mediaTypes';
	import AudioStage from './AudioStage.svelte';
	import Backdrop from './Backdrop.svelte';

	let {
		mediaType,
		mediaUrl,
		recordingUrl,
		previewUrl,
		hasPreview = true,
		paused = false,
		muted = false,
		onended,
		onfailed
	}: {
		mediaType: MediaType;
		mediaUrl: string | null;
		recordingUrl: string | null;
		previewUrl: string;
		/** False for an audio Entry without a Preview: the scene plays with no artwork. */
		hasPreview?: boolean;
		paused?: boolean;
		muted?: boolean;
		onended: () => void;
		onfailed: () => void;
	} = $props();

	let video = $state<HTMLVideoElement>();

	$effect(() => {
		if (!video) return;
		{
			const element = video;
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
		<AudioStage
			src={mediaUrl}
			artworkUrl={hasPreview ? previewUrl : null}
			{paused}
			{muted}
			{onended}
			{onfailed}
		/>
	{:else}
		<Backdrop src={previewUrl} blur={0} opacity={0.9} />
	{/if}
</div>
