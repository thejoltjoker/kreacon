<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ContentBlock from './ContentBlock.svelte';
	import { entryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/ContentBlock',
		component: ContentBlock,
		args: {
			alignment: 'left',
			imageUrl: entryFixture.preview.url,
			imageAlt: 'Placeholder artwork',
			flipImageX: false
		},
		argTypes: { alignment: { control: 'select', options: ['left', 'center', 'right'] } },
		parameters: { layout: 'fullscreen' }
	});
</script>

{#snippet content()}
	<h2 class="text-4xl font-bold">Show off your work</h2>
	<p class="text-shade-300">
		Upload pixel art, short films and chiptune and let the community vote.
	</p>
{/snippet}

<Story name="Image left">
	{#snippet template(args)}
		<ContentBlock {...args} {content} />
	{/snippet}
</Story>

<Story name="Image right" args={{ alignment: 'right' }}>
	{#snippet template(args)}
		<ContentBlock {...args} {content} />
	{/snippet}
</Story>

<Story name="Centered, flipped image" args={{ alignment: 'center', flipImageX: true }}>
	{#snippet template(args)}
		<ContentBlock {...args} {content} />
	{/snippet}
</Story>
