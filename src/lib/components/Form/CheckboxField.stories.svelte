<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import CheckboxField from './CheckboxField.svelte';
	import { ticketNotRequiredFormFixture, ticketRequiredFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/CheckboxField',
		component: CheckboxField
	});
</script>

<Story name="Checked">
	{#snippet template(args)}
		{@const form = superForm(ticketRequiredFormFixture)}
		<CheckboxField {...args} field="ticketRequired" label="Ticket required" superform={form} />
	{/snippet}
</Story>

<Story name="Unchecked">
	{#snippet template(args)}
		{@const form = superForm(ticketNotRequiredFormFixture)}
		<CheckboxField {...args} field="ticketRequired" label="Ticket required" superform={form} />
	{/snippet}
</Story>

<Story name="With description">
	{#snippet template(args)}
		{@const form = superForm(ticketRequiredFormFixture)}
		<CheckboxField
			{...args}
			field="ticketRequired"
			label="Ticket required"
			description="When off, any signed-in User can submit an Entry without a Ticket."
			superform={form}
		/>
	{/snippet}
</Story>
