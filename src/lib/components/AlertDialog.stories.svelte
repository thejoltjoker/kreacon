<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AlertDialog from './AlertDialog.svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/AlertDialog',
		component: AlertDialog,
		args: { open: true, onConfirm: () => {}, onCancel: () => {} },
		parameters: { layout: 'fullscreen' }
	});
</script>

{#snippet trigger({ props }: { props: Record<string, unknown> })}
	<Button {...props}>Open</Button>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		<AlertDialog {...args} {trigger}>
			{#snippet title()}Publish Event{/snippet}
			{#snippet description()}Entries will be visible to everyone.{/snippet}
		</AlertDialog>
	{/snippet}
</Story>

<Story name="Destructive" args={{ variant: 'destructive', confirmText: 'Revoke Ticket' }}>
	{#snippet template(args)}
		<AlertDialog {...args}>
			{#snippet title()}Revoke Ticket{/snippet}
			{#snippet description()}The user will lose access to the Event.{/snippet}
		</AlertDialog>
	{/snippet}
</Story>
