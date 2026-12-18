<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DumbDialog from './DumbDialog.svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/DumbDialog',
		component: DumbDialog,
		args: { open: true, title: 'Edit entry' },
		parameters: { layout: 'fullscreen' }
	});
</script>

{#snippet description()}
	<p>Update the title and description of your Entry before the Event closes.</p>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		<DumbDialog {...args} {description}>
			{#snippet trigger()}
				<Button>Open</Button>
			{/snippet}
		</DumbDialog>
	{/snippet}
</Story>

<Story
	name="Long title"
	args={{ title: 'Edit the entry titled "A very long title that keeps going"' }}
>
	{#snippet template(args)}
		<DumbDialog {...args} {description} />
	{/snippet}
</Story>
