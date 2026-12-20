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
			<h1 class="line-clamp-2 text-[9rem] leading-[0.95] font-bold">{entry.category}</h1>
			<div class="text-shade-200 mt-8 text-3xl">{entry.entryCount} Entries</div>
		</div>
	</div>
{:else if card === 'entry'}
	<div class="bg-shade-950 absolute inset-y-0 left-0 w-[400px] border-r border-white/10 p-10">
		<div class="text-xl font-bold">
			Kreacon <span class="text-squid-400">Beacon 2026</span>
		</div>
		<div class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 px-10">
			<img src={qr} alt="" class="h-[300px] w-[300px] rounded bg-white p-2" />
			<IdPill id={entry.id} class="text-base" />
			<div class="text-shade-200 text-center text-lg">Scan to vote &amp; react</div>
		</div>
		<div class="text-shade-300 absolute bottom-10 left-10 text-lg">
			{entry.entryIndex} / {entry.entryCount}
		</div>
	</div>
	<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden">
		<Backdrop {entry} blur={40} opacity={0.4} />
		<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
			<h1 class="line-clamp-3 text-[6rem] leading-none font-bold">{entry.title}</h1>
			<div class="flex gap-24 text-3xl">
				<div class="min-w-0">
					<div class="text-shade-300 text-xl">Author</div>
					<div class="truncate font-bold">{entry.author}</div>
				</div>
				<div class="min-w-0">
					<div class="text-shade-300 text-xl">Category</div>
					<div class="truncate font-bold">{entry.category}</div>
				</div>
			</div>
		</div>
	</div>
{:else}
	<div class="absolute inset-x-0 top-0 h-[984px]"><Media {entry} /></div>
	<div
		class="bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6"
	>
		<img src={qr} alt="" class="h-16 w-16 rounded bg-white p-1" />
		<IdPill id={entry.id} class="shrink-0 text-sm" />
		<div class="flex min-w-0 flex-1 items-baseline gap-4 text-2xl">
			<span class="truncate font-bold">{entry.title}</span>
			<span class="text-shade-300 shrink-0">by</span>
			<span class="max-w-[20%] truncate">{entry.author}</span>
		</div>
		<div class="text-shade-200 flex shrink-0 gap-6 text-xl">
			<span>{entry.category}</span>
			<span>{entry.entryIndex} / {entry.entryCount}</span>
		</div>
	</div>
{/if}
