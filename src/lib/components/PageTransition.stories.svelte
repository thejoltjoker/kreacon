<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import PageTransition from './PageTransition.svelte';

	const { Story } = defineMeta({
		title: 'Components/PageTransition',
		component: PageTransition,
		args: { key: '/events' }
	});
</script>

<Story name="Default">
	{#snippet template({ children: _children, ...args })}
		<PageTransition {...args}>
			<p>Page content</p>
		</PageTransition>
	{/snippet}
</Story>
