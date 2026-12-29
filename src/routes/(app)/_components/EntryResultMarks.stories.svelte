<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { ComponentProps } from 'svelte';
	import EntryResultMarks from './EntryResultMarks.svelte';
	import { entryMarksFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EntryResultMarks',
		component: EntryResultMarks,
		parameters: { docs: { story: { height: '160px' } } },
		args: { marks: entryMarksFixtures.rankOne }
	});
</script>

{#snippet template(args: ComponentProps<typeof EntryResultMarks>)}
	<div class="relative h-24 w-48"><EntryResultMarks {...args} /></div>
{/snippet}

<Story name="Rank one" {template} />

<Story name="Audience Favorite" args={{ marks: entryMarksFixtures.audienceFavorite }} {template} />

<Story name="Both" args={{ marks: entryMarksFixtures.both }} {template} />
