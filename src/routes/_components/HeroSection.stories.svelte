<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import HeroSection from './HeroSection.svelte';
	import { eventFixture, votingEventFixture } from '#lib/fixtures';

	const withEvents = (events: unknown[]) => mockPage({ data: { events } });

	const { Story } = defineMeta({
		title: 'Routes/App/HeroSection',
		component: HeroSection,
		parameters: { layout: 'fullscreen' },
		beforeEach: withEvents([eventFixture])
	});
</script>

<Story name="Event open for submissions" />

<Story name="Event open for voting" beforeEach={withEvents([votingEventFixture])} />

<Story name="No event" beforeEach={withEvents([])} />
