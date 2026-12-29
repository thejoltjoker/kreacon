<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningQrFixture } from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import OutroCard from './OutroCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/OutroCard',
		component: OutroCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage><OutroCard qr={screeningQrFixture} /></CardStage>
</Story>
