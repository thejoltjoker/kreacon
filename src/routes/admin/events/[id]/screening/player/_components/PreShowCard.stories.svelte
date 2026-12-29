<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningQrFixture } from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import PreShowCard from './PreShowCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/PreShowCard',
		component: PreShowCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage>
		<PreShowCard
			eventName="Beacon 2026"
			tagline="A weekend of creative work"
			qr={screeningQrFixture}
		/>
	</CardStage>
</Story>
