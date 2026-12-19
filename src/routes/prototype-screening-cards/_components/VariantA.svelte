<script lang="ts">
	import type { Card, Fixture } from '../fixtures';
	import Backdrop from './Backdrop.svelte';
	import IdPill from './IdPill.svelte';
	import Media from './Media.svelte';

	let { card, entry, qr }: { card: Card; entry: Fixture; qr: string } = $props();
</script>

{#if card === 'category'}
	<div class="bg-shade-900 absolute inset-0 flex items-center justify-center px-48">
		<h1 class="text-center text-[7rem] leading-none font-bold">{entry.category}</h1>
	</div>
{:else if card === 'entry'}
	<Backdrop {entry} />
	<div class="absolute inset-0 flex items-center justify-center gap-16 px-32">
		<div class="flex shrink-0 flex-col items-center gap-4">
			<img src={qr} alt="" class="h-64 w-64 rounded bg-white p-2" />
			<IdPill id={entry.id} class="text-sm" />
		</div>
		<div class="flex h-64 min-w-0 flex-col justify-between">
			<h1 class="line-clamp-2 text-[5rem] leading-none font-bold">{entry.title}</h1>
			<div class="flex flex-col gap-6">
				<div>
					<h3 class="truncate text-3xl font-bold">{entry.author}</h3>
					<span class="text-shade-300 text-xl">Author</span>
				</div>
				<div>
					<h3 class="truncate text-3xl font-bold">{entry.category}</h3>
					<span class="text-shade-300 text-xl">Category</span>
				</div>
			</div>
		</div>
	</div>
{:else}
	<Media {entry} />
	<div class="absolute bottom-6 left-6 flex flex-col items-start gap-2">
		<img src={qr} alt="" class="h-28 w-28 rounded bg-white p-1" />
		<IdPill id={entry.id} class="text-xs" />
	</div>
{/if}
