<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import TextAreaField from './TextAreaField.svelte';
	import { entryFormFixture, filledEntryFormFixture, invalidEntryFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/TextAreaField',
		component: TextAreaField
	});
</script>

<Story name="Empty">
	{#snippet template(args)}
		{@const form = superForm(entryFormFixture)}
		<TextAreaField {...args} field="description" label="Description" superform={form} />
	{/snippet}
</Story>

<Story name="Filled">
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<TextAreaField {...args} field="description" label="Description" superform={form} />
	{/snippet}
</Story>

<Story name="Error">
	{#snippet template(args)}
		{@const form = superForm({
			...invalidEntryFormFixture,
			errors: { description: ['Description is too long'] }
		})}
		<TextAreaField {...args} field="description" label="Description" superform={form} />
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<TextAreaField {...args} field="description" label="Description" superform={form} />
	{/snippet}
</Story>
