<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningEntryCardFixture } from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import ExportCard from './ExportCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/ExportCard',
		component: ExportCard,
		parameters: { layout: 'fullscreen' }
	});

	const { eventName, qr, previewUrl, ...entry } = screeningEntryCardFixture;
</script>

<Story name="Entry overlay">
	{#snippet template()}
		<CardStage>
			<div class="bg-shade-600 absolute inset-0">
				<ExportCard card={{ kind: 'overlay', ...entry }} {eventName} tagline="" {qr} {previewUrl} />
			</div>
		</CardStage>
	{/snippet}
</Story>
