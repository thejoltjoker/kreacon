<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Combobox from './Combobox.svelte';
	import { categoryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Combobox',
		component: Combobox,
		args: {
			type: 'single',
			items: categoryFixtures.map((c) => ({ value: c.slug, label: c.name }))
		}
	});
</script>

<Story name="Default" />

<Story name="Selected" args={{ value: 'pixel-art' }} />

<Story name="Disabled" args={{ disabled: true }} />

<Story name="No items" args={{ items: [], open: true }} />
