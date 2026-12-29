<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CompanionEntry, ViewerNotice as Notice } from '#lib/live/companion';
	import { fly } from 'svelte/transition';
	import EntryThumb from './EntryThumb.svelte';
	import ReactionPad from './ReactionPad.svelte';
	import ViewerNotice from './ViewerNotice.svelte';
	import VoteToggle from './VoteToggle.svelte';

	let {
		entry,
		notice,
		showVote,
		canVote,
		canReact,
		voted,
		latest,
		returnTo,
		onvote,
		onreact,
		onAddTicket
	}: {
		entry: CompanionEntry;
		notice: Notice | null;
		showVote: boolean;
		canVote: boolean;
		canReact: boolean;
		voted: boolean;
		latest?: string;
		returnTo: string;
		onvote: () => void;
		onreact: (emoji: string) => void;
		onAddTicket: () => void;
	} = $props();
</script>

<section class="gap-md flex flex-col" in:fly={{ y: 24, duration: 300 }} data-testid="live-entry">
	<p class="text-secondary text-sm font-bold tracking-widest uppercase">{$t('On screen now')}</p>
	<EntryThumb
		url={entry.previewUrl}
		title={entry.title}
		contain
		class="aspect-video w-full rounded-md"
	/>
	<div>
		<h1 class="text-2xl font-bold">{entry.title}</h1>
		<p class="text-shade-300">{entry.author}, {entry.categoryName}</p>
	</div>
	{#if notice}
		<ViewerNotice {notice} {returnTo} {onAddTicket} />
	{/if}
	{#if showVote}
		<VoteToggle class="w-full" {voted} disabled={!canVote} ontoggle={onvote} />
	{/if}
	<ReactionPad {latest} disabled={!canReact} {onreact} />
</section>
