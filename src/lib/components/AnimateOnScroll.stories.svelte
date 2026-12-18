<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AnimateOnScroll from './AnimateOnScroll.svelte';

	const { Story } = defineMeta({
		title: 'Components/AnimateOnScroll',
		component: AnimateOnScroll,
		args: { id: 'animate-fade', animation: 'fade' },
		argTypes: { animation: { control: 'select', options: ['fade', 'fly'] } }
	});
</script>

<Story name="Fade">
	{#snippet template({ children: _children, ...args })}
		<AnimateOnScroll {...args}>
			<p>Fades in once visible</p>
		</AnimateOnScroll>
	{/snippet}
</Story>

<Story name="Fly" args={{ id: 'animate-fly', animation: 'fly' }}>
	{#snippet template({ children: _children, ...args })}
		<AnimateOnScroll {...args}>
			<p>Flies in once visible</p>
		</AnimateOnScroll>
	{/snippet}
</Story>
