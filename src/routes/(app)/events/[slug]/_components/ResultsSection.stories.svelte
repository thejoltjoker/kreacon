<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ResultsSection from './ResultsSection.svelte';
	import { resultsViewFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/ResultsSection',
		component: ResultsSection,
		args: { results: resultsViewFixture },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Default" />

<Story
	name="No Votes"
	args={{
		results: {
			audienceFavorite: [],
			winners: [],
			categories: resultsViewFixture.categories.map((category) => ({
				...category,
				entries: category.entries.map((entry) => ({ ...entry, rank: null }))
			}))
		}
	}}
/>
