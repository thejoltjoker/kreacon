<script lang="ts">
	import type { Card, Fixture } from '../fixtures';
	import Backdrop from './Backdrop.svelte';
	import IdPill from './IdPill.svelte';
	import Media from './Media.svelte';

	let { card, entry, qr }: { card: Card; entry: Fixture; qr: string } = $props();
</script>

{#if card === 'category'}
	<div class="bg-shade-950 absolute inset-0">
		<div class="absolute top-16 left-24 text-2xl font-bold">
			Kreacon <span class="text-squid-400">Beacon 2026</span>
		</div>
		<div class="absolute right-24 bottom-24 left-24">
			<div class="text-mint-300 mb-4 font-mono text-2xl tracking-widest uppercase">
				Category {entry.categoryIndex} / {entry.categoryCount} · {entry.entryCount} Entries
			</div>
			<h1 class="line-clamp-2 text-[9rem] leading-[0.95] font-black">{entry.category}</h1>
			<div class="bg-bubblegum-500 mt-8 h-3 w-48"></div>
		</div>
	</div>
{:else if card === 'entry'}
	<Backdrop {entry} blur={0} opacity={1} />
	<div class="absolute inset-0 bg-linear-to-t from-black via-black/70 to-transparent"></div>
	<div class="absolute top-12 right-16 font-mono text-2xl text-white/80">
		{entry.category} · {entry.entryIndex} / {entry.entryCount}
	</div>
	<div class="absolute right-16 bottom-14 left-16 flex items-end gap-16">
		<div class="min-w-0 flex-1">
			<h1 class="line-clamp-2 text-[5.5rem] leading-none font-black">{entry.title}</h1>
			<div class="mt-6 flex items-baseline gap-6 text-3xl">
				<span class="truncate font-bold">{entry.author}</span>
				<span class="text-bubblegum-400 shrink-0">●</span>
				<span class="text-shade-100 truncate">{entry.category}</span>
			</div>
		</div>
		<div class="flex shrink-0 flex-col items-center gap-3">
			<img src={qr} alt="" class="h-52 w-52 rounded bg-white p-2" />
			<IdPill id={entry.id} class="text-sm" />
		</div>
	</div>
{:else}
	<div class="absolute inset-x-0 top-0 h-[984px]"><Media {entry} /></div>
	<div
		class="bg-shade-950 border-squid-600 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t-4 px-6"
	>
		<img src={qr} alt="" class="h-20 w-20 rounded bg-white p-1" />
		<IdPill id={entry.id} class="shrink-0 text-sm" />
		<div class="flex min-w-0 flex-1 items-baseline gap-4 text-2xl">
			<span class="truncate font-bold">{entry.title}</span>
			<span class="text-shade-300 shrink-0">by</span>
			<span class="max-w-[20%] truncate">{entry.author}</span>
		</div>
		<div class="text-shade-200 shrink-0 font-mono text-xl">
			{entry.category} · {entry.entryIndex}/{entry.entryCount}
		</div>
	</div>
{/if}
