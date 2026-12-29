<script lang="ts">
	import type { CardSpec } from '#lib/screening/export/exportLayout';
	import CategoryCard from './CategoryCard.svelte';
	import EntryStage from './EntryStage.svelte';
	import EntryCard from './EntryCard.svelte';
	import HandOperatedEndCard from './HandOperatedEndCard.svelte';
	import OutroCard from './OutroCard.svelte';
	import PreShowCard from './PreShowCard.svelte';
	import TitleCard from './TitleCard.svelte';

	let {
		card,
		eventName,
		tagline,
		qr,
		previewUrl
	}: {
		card: CardSpec;
		eventName: string;
		tagline: string;
		qr: string;
		previewUrl: string;
	} = $props();
</script>

<div class="relative h-[1080px] w-[1920px] overflow-hidden">
	{#if card.kind === 'pre-show'}
		<PreShowCard {eventName} {tagline} {qr} />
	{:else if card.kind === 'title'}
		<TitleCard {eventName} />
	{:else if card.kind === 'category-card'}
		<CategoryCard {eventName} categoryName={card.categoryName} entryCount={card.entryCount} />
	{:else if card.kind === 'entry-card'}
		<EntryCard
			{eventName}
			entryId={card.entryId}
			title={card.title}
			author={card.author}
			categoryName={card.categoryName}
			n={card.n}
			total={card.total}
			{qr}
			{previewUrl}
		/>
	{:else if card.kind === 'hand-operated-end'}
		<HandOperatedEndCard />
	{:else if card.kind === 'outro'}
		<OutroCard {qr} />
	{:else}
		<EntryStage
			entryId={card.entryId}
			title={card.title}
			author={card.author}
			categoryName={card.categoryName}
			n={card.n}
			total={card.total}
			{qr}
			bare
		/>
	{/if}
</div>
