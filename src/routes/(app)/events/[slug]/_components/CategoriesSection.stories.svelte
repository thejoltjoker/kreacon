<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import CategoriesSection from './CategoriesSection.svelte';
	import { eventCategoryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/CategoriesSection',
		component: CategoriesSection,
		parameters: { layout: 'padded' },
		args: { categories: eventCategoryFixtures }
	});
</script>

<Story name="Default" />

<Story name="Empty" args={{ categories: [] }} />
