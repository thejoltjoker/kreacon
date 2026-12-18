<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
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

	const withUser = (user: typeof userFixture | null) => mockPage({ data: { user } });

	const { Story } = defineMeta({
		title: 'Routes/App/ReactionsList',
		component: ReactionsList,
		args: { reactions, onAddReaction: () => {} },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Signed out" beforeEach={withUser(null)} />

<Story name="Signed in" beforeEach={withUser(userFixture)} />

<Story name="Empty, signed out" args={{ reactions: [] }} beforeEach={withUser(null)} />

<Story name="Empty, signed in" args={{ reactions: [] }} beforeEach={withUser(userFixture)} />

<Story
	name="Many reactions"
	args={{
		reactions: Array.from({ length: 24 }, (_, index) => ({
			...reactions[index % reactions.length],
			id: `reaction-${index}`
		}))
	}}
	beforeEach={withUser(userFixture)}
/>
