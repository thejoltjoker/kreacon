<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningEntryCardFixture, screeningLongEntryCardFixture } from '#lib/fixtures';
	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import EntryCard from './EntryCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/EntryCard',
		component: EntryCard,
		parameters: { layout: 'fullscreen' }
	});

	const motion = motionAt(2500, 5000);
	const leaving = motionAt(4800, 5000);
</script>

<Story name="Default (motion off)">
	<CardStage><EntryCard {...screeningEntryCardFixture} /></CardStage>
</Story>

<Story name="Long title, portrait Preview">
	<CardStage><EntryCard {...screeningLongEntryCardFixture} /></CardStage>
</Story>

<Story name="Motion">
	<CardStage><EntryCard {...screeningEntryCardFixture} {motion} /></CardStage>
</Story>

<Story name="Motion, leaving">
	<CardStage><EntryCard {...screeningEntryCardFixture} motion={leaving} /></CardStage>
</Story>

<Story name="Motion, long title">
	<CardStage><EntryCard {...screeningLongEntryCardFixture} {motion} /></CardStage>
</Story>
