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
	<CardStage><CategoryCard {...screeningCategoryCardFixture} /></CardStage>
</Story>

<Story name="Long name">
	<CardStage><CategoryCard {...screeningLongCategoryCardFixture} /></CardStage>
</Story>

<Story name="Motion">
	<CardStage><CategoryCard {...screeningCategoryCardFixture} {motion} /></CardStage>
</Story>

<Story name="Motion, leaving">
	<CardStage><CategoryCard {...screeningCategoryCardFixture} motion={leaving} /></CardStage>
</Story>

<Story name="Motion, long name">
	<CardStage><CategoryCard {...screeningLongCategoryCardFixture} {motion} /></CardStage>
</Story>
