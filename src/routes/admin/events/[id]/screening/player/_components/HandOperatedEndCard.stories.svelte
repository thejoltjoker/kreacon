<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';

	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import HandOperatedEndCard from './HandOperatedEndCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/HandOperatedEndCard',
		component: HandOperatedEndCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default (motion off)">
	{#snippet template()}
		<CardStage><HandOperatedEndCard /></CardStage>
	{/snippet}
</Story>

<Story name="Motion">
	{#snippet template()}
		<CardStage><HandOperatedEndCard motion={motionAt(2500, null)} /></CardStage>
	{/snippet}
</Story>
