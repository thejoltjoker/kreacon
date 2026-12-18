<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import FilterBar from './FilterBar.svelte';
	import { categoryFixtures, kreaconEventFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/FilterBar',
		component: FilterBar,
		parameters: { layout: 'fullscreen' },
		args: { categories: categoryFixtures, events: kreaconEventFixtures }
	});
</script>

<Story name="Default" />

<Story
	name="Category and event selected"
	parameters={{
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/entries?category=2&event=2') } }
		}
	}}
/>

<Story
	name="Many categories"
	args={{
		categories: Array.from({ length: 16 }, (_, index) => ({
			...categoryFixtures[index % categoryFixtures.length],
			id: index + 1,
			name: `Category number ${index + 1}`
		}))
	}}
/>

<Story name="No categories or events" args={{ categories: [], events: [] }} />
