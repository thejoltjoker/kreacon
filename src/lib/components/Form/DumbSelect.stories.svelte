<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DumbSelect from './DumbSelect.svelte';
	import { categoryFixtures } from '#lib/fixtures';

	const items = categoryFixtures.map((category) => ({
		value: String(category.id),
		label: category.name
	}));

	const { Story } = defineMeta({
		title: 'Components/Form/DumbSelect',
		component: DumbSelect,
		args: { type: 'single', items, placeholder: 'Select a Category' }
	});
</script>

<Story name="Empty" />

<Story name="Selected" args={{ value: items[0]?.value }} />

<Story name="Disabled" args={{ disabled: true }} />
