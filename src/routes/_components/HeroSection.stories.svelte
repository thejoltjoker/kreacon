<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import HeroSection from './HeroSection.svelte';
	import { eventFixture, votingEventFixture } from '#lib/fixtures';

	const withEvents = (events: unknown[]) => ({
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { events } } }
		}
	});

	const { Story } = defineMeta({
		title: 'Routes/App/HeroSection',
		component: HeroSection,
		parameters: { layout: 'fullscreen', ...withEvents([eventFixture]) }
	});
</script>

<Story name="Event open for submissions" />

<Story name="Event open for voting" parameters={withEvents([votingEventFixture])} />

<Story name="No event" parameters={withEvents([])} />
