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
	<CardStage><OutroCard qr={screeningQrFixture} /></CardStage>
</Story>

<Story name="Motion">
	<CardStage><OutroCard qr={screeningQrFixture} motion={motionAt(2500, null)} /></CardStage>
</Story>
