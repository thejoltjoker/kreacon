<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ResultsSection from './ResultsSection.svelte';
	import { resultsViewFixture, resultsViewFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/ResultsSection',
		component: ResultsSection,
		args: { results: resultsViewFixture },
		parameters: { layout: 'padded', docs: { story: { height: '720px' } } }
	});
</script>

<Story name="Default" />

<Story name="No Votes" args={{ results: resultsViewFixtures.noVotes }} />
