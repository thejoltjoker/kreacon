<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EventCombobox from './EventCombobox.svelte';
	import { kreaconEventFixtures } from '#lib/fixtures';

	const items = kreaconEventFixtures.map((event) => ({
		label: event.name,
		value: event.id.toString()
	}));

	const { Story } = defineMeta({
		title: 'Routes/Entries/EventCombobox',
		component: EventCombobox,
		parameters: { layout: 'padded' },
		args: { items }
	});
</script>

<Story name="Default" />

<Story
	name="Event selected"
	args={{ items }}
	parameters={{
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/entries?event=2') } }
		}
	}}
/>

<Story name="No events" args={{ items: [] }} />
