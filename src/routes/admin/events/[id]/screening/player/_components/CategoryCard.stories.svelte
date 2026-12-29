<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningCategoryCardFixture, screeningLongCategoryCardFixture } from '#lib/fixtures';
	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import CategoryCard from './CategoryCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/CategoryCard',
		component: CategoryCard,
		parameters: { layout: 'fullscreen' }
	});

	const motion = motionAt(2500, 5000);
	const leaving = motionAt(4800, 5000);
</script>

<Story name="Default (motion off)">
	{#snippet template()}
		<CardStage><CategoryCard {...screeningCategoryCardFixture} /></CardStage>
	{/snippet}
</Story>

<Story name="Long name">
	{#snippet template()}
		<CardStage><CategoryCard {...screeningLongCategoryCardFixture} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion">
	{#snippet template()}
		<CardStage><CategoryCard {...screeningCategoryCardFixture} {motion} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion, leaving">
	{#snippet template()}
		<CardStage><CategoryCard {...screeningCategoryCardFixture} motion={leaving} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion, long name">
	{#snippet template()}
		<CardStage><CategoryCard {...screeningLongCategoryCardFixture} {motion} /></CardStage>
	{/snippet}
</Story>
