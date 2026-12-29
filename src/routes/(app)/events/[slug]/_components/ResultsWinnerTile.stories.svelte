<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { ComponentProps } from 'svelte';
	import ResultsWinnerTile from './ResultsWinnerTile.svelte';
	import { resultEntryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/ResultsWinnerTile',
		component: ResultsWinnerTile,
		parameters: { docs: { story: { height: '320px' } } },
		args: { entry: resultEntryFixture, favorite: false }
	});
</script>

{#snippet template(args: ComponentProps<typeof ResultsWinnerTile>)}
	<div class="w-64"><ResultsWinnerTile {...args} /></div>
{/snippet}

<Story name="Rank one" {template} />

<Story name="Audience Favorite" args={{ favorite: true }} {template} />

<Story
	name="Long content"
	args={{
		entry: {
			...resultEntryFixture,
			title: 'An extraordinarily long entry title that should be truncated or wrapped gracefully',
			user: { ...resultEntryFixture.user, username: 'averyveryverylongusernamethatkeepsgoing' }
		}
	}}
	{template}
/>
