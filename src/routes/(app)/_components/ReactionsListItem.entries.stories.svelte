<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsListItem from './ReactionsListItem.svelte';
	import { entryAuthorFixture, entryReactionFixtures } from '#lib/fixtures';

	const [reaction] = entryReactionFixtures;

	const { Story } = defineMeta({
		title: 'Routes/Entries/ReactionsListItem',
		component: ReactionsListItem,
		args: {
			reaction: {
				id: `${reaction.userId}-${reaction.value}`,
				url: `/users/${reaction.user.username}/reactions`,
				image: {
					src: entryAuthorFixture.avatar?.url ?? '',
					alt: `${reaction.user.username} avatar`
				},
				value: reaction.value
			}
		}
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<ul class="w-[160px]">
			<ReactionsListItem {...args} />
		</ul>
	{/snippet}
</Story>
