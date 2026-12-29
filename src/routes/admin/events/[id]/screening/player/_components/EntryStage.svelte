<script lang="ts">
	import type { Snippet } from 'svelte';
	import EntryBar from './EntryBar.svelte';

	let {
		entryId,
		title,
		author,
		categoryName,
		n,
		total,
		qr,
		children
	}: {
		entryId: string;
		title: string;
		author: string;
		categoryName: string;
		n: number;
		total: number;
		qr: string;
		children: Snippet;
	} = $props();
</script>

<div class="absolute inset-x-0 top-0 h-[984px] bg-black">{@render children()}</div>
<EntryBar {entryId} {title} {author} {categoryName} {n} {total} {qr} />
