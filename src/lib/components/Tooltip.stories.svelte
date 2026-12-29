<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Tooltip from './Tooltip.svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/Tooltip',
		component: Tooltip,
		args: { open: true }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<Tooltip {...args}>
			{#snippet trigger()}
				<Button variant="outline">Hover me</Button>
			{/snippet}
			Votes close on Friday
		</Tooltip>
	{/snippet}
</Story>
