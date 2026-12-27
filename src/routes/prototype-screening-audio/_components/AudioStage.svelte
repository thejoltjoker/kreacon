<script lang="ts">
	import Backdrop from '../../prototype-screening-cards/_components/Backdrop.svelte';
	import { player } from '../audio.svelte';
	import type { AudioFixture } from '../fixtures';
	import PixelViz from './PixelViz.svelte';
	import SynthwaveViz from './SynthwaveViz.svelte';

	let {
		variant,
		entry,
		useCapture
	}: { variant: string; entry: AudioFixture; useCapture: boolean } = $props();

	let artFailed = $state(false);
	let hasArt = $derived(!!entry.preview && !artFailed);
</script>

{#snippet art(size: string)}
	{#if hasArt}
		<img
			src={entry.preview}
			alt=""
			onerror={() => (artFailed = true)}
			class="rounded-lg object-contain shadow-2xl {size}"
			style:image-rendering={entry.pixelated ? 'pixelated' : undefined}
		/>
	{:else}
		<div
			class="from-squid-700 to-bubblegum-700 flex aspect-square items-center justify-center rounded-lg bg-linear-135 p-10 text-center shadow-2xl {size}"
		>
			<span class="line-clamp-4 text-6xl leading-tight font-bold">{entry.title}</span>
		</div>
	{/if}
{/snippet}

{#snippet progress()}
	<div class="absolute inset-x-0 bottom-0 h-2 bg-white/10">
		<div class="bg-squid-400 h-full" style:width="{player.progress * 100}%"></div>
	</div>
{/snippet}

<div class="absolute inset-0 overflow-hidden bg-black">
	{#if useCapture && entry.capture}
		<video src={entry.capture} autoplay muted loop playsinline class="h-full w-full object-contain"
		></video>
	{:else if variant === 'A'}
		<Backdrop {entry} blur={60} opacity={0.45} />
		<div class="absolute inset-0 flex items-center justify-center">
			{@render art('h-[760px] w-[760px]')}
		</div>
		{@render progress()}
	{:else if variant === 'B'}
		<div class="bg-shade-950 absolute inset-0"></div>
		<div class="absolute inset-0 flex items-end justify-center px-16 pt-16 pb-12">
			<PixelViz cols={96} rows={46} class="h-full w-full" />
		</div>
		{@render progress()}
	{:else if variant === 'D'}
		<SynthwaveViz class="absolute inset-0 h-full w-full" />
		{@render progress()}
	{:else if variant === 'E'}
		<SynthwaveViz class="absolute inset-0 h-full w-full" />
		<div class="absolute inset-0 flex items-center justify-center">
			{@render art('h-[560px] w-auto max-w-[900px] ring-1 ring-white/20')}
		</div>
		{@render progress()}
	{:else}
		<Backdrop {entry} blur={80} opacity={0.3} />
		<div class="absolute inset-0 flex items-center gap-20 px-24">
			{@render art('h-[640px] w-[640px] shrink-0')}
			<PixelViz cols={63} rows={40} mirror class="h-[640px] min-w-0 flex-1" />
		</div>
		{@render progress()}
	{/if}
</div>
