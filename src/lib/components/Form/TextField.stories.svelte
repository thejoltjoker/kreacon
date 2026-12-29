<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import TextField from './TextField.svelte';
	import { entryFormFixture, filledEntryFormFixture, invalidEntryFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/TextField',
		component: TextField
	});
</script>

<Story name="Empty">
	{#snippet template(args)}
		{@const form = superForm(entryFormFixture)}
		<TextField {...args} field="title" label="Title" superform={form} />
	{/snippet}
</Story>

<Story name="Filled">
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<TextField {...args} field="title" label="Title" superform={form} />
	{/snippet}
</Story>

<Story name="Error">
	{#snippet template(args)}
		{@const form = superForm(invalidEntryFormFixture)}
		<TextField {...args} field="title" label="Title" superform={form} />
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		{@const form = superForm(filledEntryFormFixture)}
		<TextField {...args} field="title" label="Title" superform={form} />
	{/snippet}
</Story>
