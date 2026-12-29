<script lang="ts">
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import AudioPlayer from '#lib/components/AudioPlayer.svelte';
	import VideoPlayer from '#lib/components/VideoPlayer.svelte';
	import { getMediaTypeForMime } from '#lib/helpers/mediaTypes';
	import { cn } from '#lib/utils';
	import type { PageData } from '../$types';

	let { entry }: { entry: NonNullable<PageData['entry']> } = $props();
</script>

<section id="entry-media" class="gap-sm flex flex-col items-center">
	{#if entry.recording}
		<div id="entry-recording" class="w-full">
			<VideoPlayer src={entry.recording.url} poster={entry.preview?.url} />
		</div>
	{/if}
	{#if entry.media}
		{@const mediaType = getMediaTypeForMime(entry.media.type)}
		{#if mediaType === 'image'}
			<img
				src={`${entry.media?.url}`}
				alt={entry.title}
				class={cn(
					'rounded-form h-full w-full overflow-hidden object-cover object-center',
					entry.category?.name?.toLowerCase().includes('oldschool graphics') && 'render-pixelated'
				)}
			/>
		{:else if mediaType === 'video'}
			<VideoPlayer src={entry.media.url} poster={entry.preview?.url} />
		{:else if mediaType === 'audio'}
			<AudioPlayer src={entry.media.url} poster={previewUrlOrStandIn(entry)} />
		{/if}
	{:else}
		<p>No media found</p>
	{/if}
</section>
