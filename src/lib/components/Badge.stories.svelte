<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Badge from './Badge.svelte';
	import { categoryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Badge',
		component: Badge,
		args: { variant: 'default', size: 'md', outlined: false },
		argTypes: {
			variant: {
				control: 'select',
				options: [
					'default',
					'primary',
					'secondary',
					'tertiary',
					'destructive',
					'success',
					'neutral'
				]
			},
			size: { control: 'select', options: ['sm', 'md', 'lg', 'form'] }
		}
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<Badge {...args}>Pixel Art</Badge>
	{/snippet}
</Story>

<Story name="Outlined" args={{ variant: 'primary', outlined: true }}>
	{#snippet template(args)}
		<Badge {...args}>Pixel Art</Badge>
	{/snippet}
</Story>

<Story name="Category list" asChild>
	<div class="gap-xs flex">
		{#each categoryFixtures as category (category.id)}
			<Badge variant="secondary">{category.name}</Badge>
		{/each}
	</div>
</Story>
