<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';

	import CardStage from './CardStage.svelte';
	import HandOperatedEndCard from './HandOperatedEndCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/HandOperatedEndCard',
		component: HandOperatedEndCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage><HandOperatedEndCard /></CardStage>
</Story>
