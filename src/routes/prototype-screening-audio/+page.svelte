<!--
	PROTOTYPE (#273 "How is an audio Entry shown on screen?"), throwaway.
	Three ways to fill the 1920×984 Entry area above the card bar from #272 (variant D) while an
	audio Entry plays, switchable via ?variant=A|B|C|D|E. "Capture video" toggles option (c): a supplied
	capture video takes over in every variant. ?frame=<fixture> shows one frame at full size.
-->
<script lang="ts">
	import { page } from '$app/state';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { createPublicUrl } from '#lib/utils';
	import QRCode from 'qrcode';
	import EntryBar from '../prototype-screening-cards/_components/EntryBar.svelte';
	import { player } from './audio.svelte';
	import { fixtures, type AudioFixture } from './fixtures';
	import AudioStage from './_components/AudioStage.svelte';

	const W = 1920;
	const H = 1080;
	const names = {
		A: 'Artwork',
		B: 'Pixel visualizer',
		C: 'Artwork + visualizer',
		D: 'Synthwave',
		E: 'Synthwave + artwork'
	};

	let variant = $derived(page.url.searchParams.get('variant') ?? 'A');
	let frame = $derived(page.url.searchParams.get('frame'));
	let single = $derived(frame ? fixtures.find((f) => f.key === frame) : undefined);
	let useCapture = $state(true);

	let qrs = $state<Record<string, string>>({});
	$effect(() => {
		for (const f of fixtures) {
			QRCode.toDataURL(createPublicUrl(`/entries/${f.id}`), { width: 200, margin: 1 }).then(
				(url) => (qrs[f.id] = url)
			);
		}
	});

	let viewport = $state(1600);

	function href(key: string | null) {
		const url = new URL(page.url.href);
		if (key) url.searchParams.set('frame', key);
		else url.searchParams.delete('frame');
		return url.pathname + url.search;
	}
</script>

{#snippet scaled(entry: AudioFixture, width: number)}
	<div
		class="relative overflow-hidden bg-black"
		style:width="{width}px"
		style:height="{(width * H) / W}px"
	>
		<div
			class="absolute top-0 left-0 origin-top-left overflow-hidden font-[Figtree] text-white"
			style:width="{W}px"
			style:height="{H}px"
			style:transform="scale({width / W})"
		>
			<div class="absolute inset-x-0 top-0 h-[984px]">
				<AudioStage {variant} {entry} {useCapture} />
			</div>
			<EntryBar {entry} qr={qrs[entry.id] ?? ''} />
		</div>
	</div>
{/snippet}

<div class="fixed inset-0 z-50 overflow-auto bg-neutral-800 pb-24" bind:clientWidth={viewport}>
	<div
		class="sticky top-0 z-10 flex items-center gap-4 bg-neutral-900 px-4 py-2 text-sm text-neutral-200"
	>
		<button
			class="rounded bg-yellow-300 px-3 py-1 font-bold text-black"
			onclick={() => player.toggle(fixtures[0].media!)}
		>
			{player.playing ? 'Pause' : 'Play'} sound
		</button>
		<button class="rounded border border-neutral-500 px-3 py-1" onclick={() => player.toggleMute()}>
			{player.muted ? 'Unmute' : 'Mute'}
		</button>
		<label class="flex items-center gap-2">
			<input type="checkbox" bind:checked={useCapture} /> Capture video when supplied
		</label>
		<span class="text-neutral-400">One sample track drives every frame; starts muted.</span>
		{#if single}<a class="ml-auto text-yellow-300 underline" href={href(null)}>← all frames</a>{/if}
	</div>
	{#if single}
		<div class="p-4">{@render scaled(single, Math.min(W, viewport - 32))}</div>
	{:else}
		<div class="grid grid-cols-2 gap-4 p-4 text-sm text-neutral-300">
			{#each fixtures as f (f.key)}
				<a href={href(f.key)} class="flex flex-col gap-1 outline-yellow-300 hover:outline-2">
					<span>{f.label}</span>
					{@render scaled(f, Math.floor((viewport - 48) / 2))}
				</a>
			{/each}
		</div>
	{/if}
</div>

<PrototypeSwitcher variants={['A', 'B', 'C', 'D', 'E']} {names} />
