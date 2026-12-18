<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EventsSection from './EventsSection.svelte';
	import { eventWithCategoriesFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EventsSection',
		component: EventsSection,
		args: { events: eventWithCategoriesFixtures.slice(0, 3) },
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />

<Story name="Single event" args={{ events: eventWithCategoriesFixtures.slice(0, 1) }} />

<Story name="Empty" args={{ events: [] }} />
