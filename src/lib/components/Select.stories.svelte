<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Select from './Select.svelte';
	import { categoryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Select',
		component: Select,
		args: {
			placeholder: 'Select a Category',
			items: categoryFixtures.map((c) => ({ value: c.slug, label: c.name }))
		}
	});
</script>

<Story name="Default" />

<Story name="Selected" args={{ value: 'pixel-art' }} />

<Story name="Disabled" args={{ disabled: true }} />
