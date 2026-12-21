<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import CategoriesAccordion from './CategoriesAccordion.svelte';
	import { eventCategoryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/CategoriesAccordion',
		component: CategoriesAccordion,
		parameters: { layout: 'padded' },
		args: { categories: eventCategoryFixtures }
	});
</script>

<Story name="Default" />

<Story name="Empty" args={{ categories: [] }} />

<Story
	name="Without rules"
	args={{ categories: eventCategoryFixtures.map((category) => ({ ...category, rules: [] })) }}
/>
