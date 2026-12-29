<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsListItem from './ReactionsListItem.svelte';
	import { entryReactionFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/ReactionsListItem',
		component: ReactionsListItem,
		parameters: { layout: 'padded' },
		args: { reaction: entryReactionFixtures[0] }
	});
</script>

<Story name="Recent" />

<Story name="Older" args={{ reaction: entryReactionFixtures[2] }} />

<Story name="Without avatar" args={{ reaction: entryReactionFixtures[1] }} />
