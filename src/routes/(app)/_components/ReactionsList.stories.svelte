<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsList from './ReactionsList.svelte';
	import { entryReactionFixtures, userFixture } from '#lib/fixtures';

	const reactions = entryReactionFixtures.map((reaction) => ({
		id: `${reaction.userId}-${reaction.value}`,
		url: `/users/${reaction.user.username}/reactions`,
		image: { src: reaction.user.avatar?.url ?? '', alt: `${reaction.user.username} avatar` },
		value: reaction.value
	}));

	const signedIn = {
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { user: userFixture } } }
		}
	};

	const { Story } = defineMeta({
		title: 'Routes/Entries/ReactionsList',
		component: ReactionsList,
		parameters: { layout: 'padded' },
		args: { reactions, onAddReaction: () => {} }
	});
</script>

<Story name="Signed in" parameters={signedIn} />

<Story name="Signed in, no reactions" args={{ reactions: [] }} parameters={signedIn} />

<Story
	name="Many reactions"
	args={{
		reactions: Array.from({ length: 24 }, (_, index) => ({
			...reactions[index % reactions.length],
			id: `reaction-${index}`
		}))
	}}
	parameters={signedIn}
/>

<Story name="Signed out" />

<Story name="Signed out, no reactions" args={{ reactions: [] }} />
