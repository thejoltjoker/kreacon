<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsListItem from './ReactionsListItem.svelte';
	import { entryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/ReactionsListItem',
		component: ReactionsListItem,
		args: {
			reaction: {
				id: 'reaction-0001',
				url: '/entries/entry-0001',
				image: { src: entryFixture.preview.url, alt: entryFixture.title },
				value: '🔥'
			}
		}
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<ul class="w-40">
			<ReactionsListItem {...args} />
		</ul>
	{/snippet}
</Story>
