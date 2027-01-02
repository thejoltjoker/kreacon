<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningEntryCardFixture, screeningLongEntryCardFixture } from '#lib/fixtures';
	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import EntryCard from './EntryCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/EntryCard',
		component: EntryCard,
		parameters: { layout: 'fullscreen' }
	});

	const motion = motionAt(2500, 5000);
	const leaving = motionAt(4800, 5000);
</script>

<Story name="Default (motion off)">
	{#snippet template()}
		<CardStage><EntryCard {...screeningEntryCardFixture} /></CardStage>
	{/snippet}
</Story>

<Story name="Long title, portrait Preview">
	{#snippet template()}
		<CardStage><EntryCard {...screeningLongEntryCardFixture} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion">
	{#snippet template()}
		<CardStage><EntryCard {...screeningEntryCardFixture} {motion} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion, leaving">
	{#snippet template()}
		<CardStage><EntryCard {...screeningEntryCardFixture} motion={leaving} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion, long title">
	{#snippet template()}
		<CardStage><EntryCard {...screeningLongEntryCardFixture} {motion} /></CardStage>
	{/snippet}
</Story>
