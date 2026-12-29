<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CompanionEntry } from '#lib/live/companion';
	import PreviousEntryRow from './PreviousEntryRow.svelte';

	let {
		entries,
		showingAll,
		reactions,
		voted,
		canVote,
		disabled,
		onvote
	}: {
		entries: CompanionEntry[];
		showingAll: boolean;
		reactions: Record<string, string>;
		voted: Set<string>;
		canVote: boolean;
		disabled: boolean;
		onvote: (entryId: string, voted: boolean) => void;
	} = $props();
</script>

<section>
	<h2 class="text-lg font-bold">{showingAll ? $t('All Entries') : $t('Previous Entries')}</h2>
	<ul class="divide-shade-700 divide-y">
		{#each entries as entry (entry.id)}
			<PreviousEntryRow
				{entry}
				reaction={reactions[entry.id]}
				voted={voted.has(entry.id)}
				{canVote}
				{disabled}
				ontoggle={() => onvote(entry.id, !voted.has(entry.id))}
			/>
		{/each}
	</ul>
</section>
