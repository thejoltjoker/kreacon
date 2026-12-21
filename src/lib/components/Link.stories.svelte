<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Link from './Link.svelte';

	const { Story } = defineMeta({
		title: 'Components/Link',
		component: Link,
		args: { href: '/events' }
	});
</script>

<Story name="Default">
	{#snippet template({ children: _children, ...args })}
		<Link {...args}>Browse events</Link>
	{/snippet}
</Story>
