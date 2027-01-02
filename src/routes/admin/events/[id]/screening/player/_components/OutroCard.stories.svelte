<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningQrFixture } from '#lib/fixtures';
	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import OutroCard from './OutroCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/OutroCard',
		component: OutroCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default (motion off)">
	{#snippet template()}
		<CardStage><OutroCard qr={screeningQrFixture} /></CardStage>
	{/snippet}
</Story>

<Story name="Motion">
	{#snippet template()}
		<CardStage><OutroCard qr={screeningQrFixture} motion={motionAt(2500, null)} /></CardStage>
	{/snippet}
</Story>
