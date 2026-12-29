<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { Component } from 'svelte';
	import GenericForm from './GenericForm.svelte';
	import TextField from './TextField.svelte';
	import TextAreaField from './TextAreaField.svelte';
	import FormMessage from './FormMessage.svelte';
	import Button from '../Button.svelte';
	import { entryFormFixture, errorEntryFormFixture, invalidEntryFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/GenericForm',
		component: GenericForm as unknown as Component,
		args: { data: entryFormFixture }
	});
</script>

{#snippet fields()}
	<TextField field="title" label="Title" />
	<TextAreaField field="description" label="Description" />
	<FormMessage />
	<Button type="submit">Save entry</Button>
{/snippet}

<Story name="Default" children={fields} />

<Story name="Validation errors" args={{ data: invalidEntryFormFixture }} children={fields} />

<Story name="Server error" args={{ data: errorEntryFormFixture }} children={fields} />
