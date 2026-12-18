<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsList from './ReactionsList.svelte';
	import { entryFixtures, userFixture } from '#lib/fixtures';

	const emojis = ['🔥', '😍', '👏', '🎉', '💯', '🤯'];
	const reactions = entryFixtures.map((entry, index) => ({
		id: `reaction-${index}`,
		url: `/entries/${entry.id}`,
		image: { src: entry.preview.url, alt: entry.title },
		value: emojis[index % emojis.length]
	}));

	const withUser = (user: typeof userFixture | null) => ({
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { user } } }
		}
	});

	const { Story } = defineMeta({
		title: 'Routes/App/ReactionsList',
		component: ReactionsList,
		args: { reactions, onAddReaction: () => {} },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Signed out" parameters={withUser(null)} />

<Story name="Signed in" parameters={withUser(userFixture)} />

<Story name="Empty, signed out" args={{ reactions: [] }} parameters={withUser(null)} />

<Story name="Empty, signed in" args={{ reactions: [] }} parameters={withUser(userFixture)} />
