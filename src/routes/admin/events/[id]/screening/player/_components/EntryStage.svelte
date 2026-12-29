<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n';
	import IdPill from './IdPill.svelte';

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
<div
	class="bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6 text-white"
>
	<img src={qr} alt="" class="h-16 w-16 shrink-0 rounded bg-white p-1" />
	<IdPill id={entryId} class="shrink-0 text-sm" />
	<div class="min-w-0 flex-1 truncate text-2xl">
		<span class="font-bold">{title}</span>
		<span class="text-shade-300">{$t('by')} {author}</span>
	</div>
	<div class="text-shade-200 flex shrink-0 gap-6 text-xl">
		<span>{categoryName}</span>
		<span>{n} / {total}</span>
	</div>
	<div class="w-[360px] shrink-0" data-testid="reactions-slot"></div>
</div>
