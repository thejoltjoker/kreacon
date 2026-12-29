<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import FormMessage from './FormMessage.svelte';
	import { entryFormFixture, errorEntryFormFixture, successEntryFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/FormMessage',
		component: FormMessage
	});
</script>

<Story name="No message">
	{#snippet template(args)}
		{@const form = superForm(entryFormFixture)}
		<FormMessage {...args} superform={form} />
	{/snippet}
</Story>

<Story name="Error">
	{#snippet template(args)}
		{@const form = superForm(errorEntryFormFixture)}
		<FormMessage {...args} superform={form} />
	{/snippet}
</Story>

<Story name="Success">
	{#snippet template(args)}
		{@const form = superForm(successEntryFormFixture)}
		<FormMessage {...args} superform={form} />
	{/snippet}
</Story>
