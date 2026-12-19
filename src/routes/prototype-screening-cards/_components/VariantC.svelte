<script lang="ts">
	import { categories, type Card, type Fixture } from '../fixtures';
	import Backdrop from './Backdrop.svelte';
	import IdPill from './IdPill.svelte';
	import Media from './Media.svelte';

	let { card, entry, qr }: { card: Card; entry: Fixture; qr: string } = $props();

	function railClass(i: number) {
		const n = i + 1;
		if (n === entry.categoryIndex) return 'text-mint-300 font-bold';
		if (n < entry.categoryIndex) return 'text-shade-500 line-through';
		return 'text-shade-200';
	}
	const qrSize = $derived(card === 'entry' ? 'h-[300px] w-[300px]' : 'h-56 w-56');
</script>

<div
	class="bg-shade-950 absolute inset-y-0 left-0 flex w-[400px] flex-col border-r border-white/10 p-10"
>
	<div class="text-xl font-bold">
		Kreacon <span class="text-squid-400">Beacon 2026</span>
	</div>
	{#if card === 'category'}
		<ol class="mt-10 flex flex-col gap-3 text-xl">
			{#each categories as c, i (c)}
				<li class={railClass(i)}>
					{c}
				</li>
			{/each}
		</ol>
	{:else}
		<div class="mt-auto flex flex-col items-center gap-4">
			<img src={qr} alt="" class="rounded bg-white p-2 {qrSize}" />
			<IdPill id={entry.id} class="text-base" />
			<div class="text-shade-200 text-center text-lg">Scan to vote &amp; react</div>
		</div>
		{#if card === 'inEntry'}
			<div class="mt-8 flex flex-col gap-1 text-xl">
				<span class="line-clamp-2 font-bold">{entry.title}</span>
				<span class="text-shade-200 truncate">{entry.author}</span>
			</div>
		{/if}
		<div class="text-shade-300 mt-auto font-mono text-lg">
			{entry.entryIndex} / {entry.entryCount}
		</div>
	{/if}
</div>

<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden">
	{#if card === 'category'}
		<div class="absolute inset-0 flex flex-col justify-center px-24">
			<h1 class="line-clamp-3 text-[7.5rem] leading-none font-black">{entry.category}</h1>
			<div class="text-shade-200 mt-8 text-3xl">{entry.entryCount} Entries</div>
		</div>
	{:else if card === 'entry'}
		<Backdrop {entry} blur={40} opacity={0.4} />
		<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
			<h1 class="line-clamp-3 text-[6rem] leading-none font-black">{entry.title}</h1>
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
	{:else}
		<Media {entry} />
	{/if}
</div>
