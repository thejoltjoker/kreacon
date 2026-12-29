<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { PencilIcon, TrashIcon } from '@lucide/svelte';
	import DropdownMenu from './DropdownMenu.svelte';
	import DropdownMenuItem from './DropdownMenuItem.svelte';
	import DropdownMenuSeparator from './DropdownMenuSeparator.svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/DropdownMenu',
		component: DropdownMenu,
		args: { open: true }
	});
</script>

{#snippet trigger()}
	<Button variant="outline">Actions</Button>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		<DropdownMenu {...args} {trigger}>
			<DropdownMenuItem icon={PencilIcon}>Edit entry</DropdownMenuItem>
			<DropdownMenuItem href="/events">Go to events</DropdownMenuItem>
			<DropdownMenuItem disabled>Unavailable</DropdownMenuItem>
			<DropdownMenuSeparator />
			<DropdownMenuItem icon={TrashIcon}>Delete entry</DropdownMenuItem>
		</DropdownMenu>
	{/snippet}
</Story>

<Story name="Empty">
	{#snippet template(args)}
		<DropdownMenu {...args} {trigger} />
	{/snippet}
</Story>
