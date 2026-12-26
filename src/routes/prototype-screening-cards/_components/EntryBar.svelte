<script lang="ts">
	import type { Fixture } from '../fixtures';
	import IdPill from './IdPill.svelte';

	let { entry, qr }: { entry: Fixture; qr: string } = $props();
</script>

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
