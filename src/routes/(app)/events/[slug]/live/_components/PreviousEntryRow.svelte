<script lang="ts">
	import type { CompanionEntry } from '#lib/live/companion';
	import EntryThumb from './EntryThumb.svelte';
	import VoteToggle from './VoteToggle.svelte';

	let {
		entry,
		reaction,
		voted,
		canVote,
		disabled = false,
		ontoggle
	}: {
		entry: CompanionEntry;
		reaction?: string;
		voted: boolean;
		canVote: boolean;
		disabled?: boolean;
		ontoggle: () => void;
	} = $props();
</script>

<li class="gap-sm flex items-center py-2" data-testid="previous-entry">
	<a href="/entries/{entry.id}" class="gap-sm flex min-w-0 grow items-center">
		<EntryThumb url={entry.previewUrl} title={entry.title} class="size-14 shrink-0 rounded-xs" />
		<div class="min-w-0">
			<p class="truncate font-bold">{entry.title}</p>
			<p class="text-shade-300 truncate text-sm">{entry.author}, {entry.categoryName}</p>
		</div>
	</a>
	{#if reaction}<span class="font-emoji text-xl">{reaction}</span>{/if}
	{#if canVote || voted}
		<VoteToggle {voted} {disabled} size="sm" {ontoggle} />
	{/if}
</li>
