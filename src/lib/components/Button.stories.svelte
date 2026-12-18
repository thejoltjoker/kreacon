<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { PlusIcon } from '@lucide/svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/Button',
		component: Button,
		args: { variant: 'default', size: 'default', disabled: false },
		argTypes: {
			variant: {
				control: 'select',
				options: ['default', 'white', 'destructive', 'muted', 'outline', 'ghost', 'link', 'neutral']
			},
			size: { control: 'select', options: ['default', 'sm', 'lg', 'icon', 'square-form'] }
		}
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<Button {...args}>Create event</Button>
	{/snippet}
</Story>

<Story name="Destructive" args={{ variant: 'destructive' }}>
	{#snippet template(args)}
		<Button {...args}>Delete entry</Button>
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		<Button {...args}>Submit entry</Button>
	{/snippet}
</Story>

<Story name="With icon" args={{ icon: PlusIcon }}>
	{#snippet template(args)}
		<Button {...args}>Add category</Button>
	{/snippet}
</Story>

<Story name="As link" args={{ href: '/events' }}>
	{#snippet template(args)}
		<Button {...args}>Browse events</Button>
	{/snippet}
</Story>
