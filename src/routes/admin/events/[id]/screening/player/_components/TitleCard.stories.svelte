<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';

	import CardStage from './CardStage.svelte';
	import TitleCard from './TitleCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/TitleCard',
		component: TitleCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage><TitleCard eventName="Beacon 2026" /></CardStage>
</Story>
