<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningCategoryCardFixture, screeningLongCategoryCardFixture } from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import CategoryCard from './CategoryCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/CategoryCard',
		component: CategoryCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage><CategoryCard {...screeningCategoryCardFixture} /></CardStage>
</Story>

<Story name="Long name">
	<CardStage><CategoryCard {...screeningLongCategoryCardFixture} /></CardStage>
</Story>
