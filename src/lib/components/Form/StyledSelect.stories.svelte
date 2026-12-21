<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import StyledSelect from './StyledSelect.svelte';
	import { categoryFixtures } from '#lib/fixtures';

	const items = categoryFixtures.map((category) => ({
		value: String(category.id),
		label: category.name
	}));

	const { Story } = defineMeta({
		title: 'Components/Form/StyledSelect',
		component: StyledSelect,
		args: { type: 'single', items, placeholder: 'Select a Category' }
	});
</script>

<Story name="Empty" />

<Story name="Selected" args={{ value: items[0]?.value }} />

<Story name="Disabled" args={{ disabled: true }} />

<Story name="No items" args={{ items: [] }} />

<Story
	name="With disabled item"
	args={{ items: items.map((item, i) => ({ ...item, disabled: i === 0 })) }}
/>
