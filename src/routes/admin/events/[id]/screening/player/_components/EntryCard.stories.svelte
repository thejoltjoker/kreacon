<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningEntryCardFixture, screeningLongEntryCardFixture } from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import EntryCard from './EntryCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/EntryCard',
		component: EntryCard,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	<CardStage><EntryCard {...screeningEntryCardFixture} /></CardStage>
</Story>

<Story name="Long title, portrait Preview">
	<CardStage><EntryCard {...screeningLongEntryCardFixture} /></CardStage>
</Story>
