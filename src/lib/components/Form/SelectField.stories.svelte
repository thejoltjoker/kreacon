<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import SelectField from './SelectField.svelte';
	import {
		categoryFixtures,
		entryFormFixture,
		filledEntryFormFixture,
		invalidEntryFormFixture
	} from '#lib/fixtures';

	const items = categoryFixtures.map((category) => ({
		value: String(category.id),
		label: category.name
	}));

	const { Story } = defineMeta({
		title: 'Components/Form/SelectField',
		component: SelectField,
		args: { label: 'Category', items, placeholder: 'Select a Category' }
	});
</script>

<Story name="Empty">
	{#snippet template(args)}
		{@const form = superForm(entryFormFixture)}
		<SelectField {...args} field="category" superform={form} />
	{/snippet}
</Story>

<Story name="Selected">
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<SelectField {...args} field="category" superform={form} />
	{/snippet}
</Story>

<Story name="Error">
	{#snippet template(args)}
		{@const form = superForm(invalidEntryFormFixture)}
		<SelectField {...args} field="category" superform={form} />
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<SelectField {...args} field="category" superform={form} />
	{/snippet}
</Story>
