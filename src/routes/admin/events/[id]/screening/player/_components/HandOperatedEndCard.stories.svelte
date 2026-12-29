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
	<CardStage><HandOperatedEndCard /></CardStage>
</Story>

<Story name="Motion">
	<CardStage><HandOperatedEndCard motion={motionAt(2500, null)} /></CardStage>
</Story>
