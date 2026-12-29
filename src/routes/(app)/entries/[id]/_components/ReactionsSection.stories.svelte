<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsSection from './ReactionsSection.svelte';
	import { entryReactionFixtures, userFixture } from '#lib/fixtures';

	const signedIn = mockPage({ data: { user: userFixture } });

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/ReactionsSection',
		component: ReactionsSection,
		parameters: { layout: 'padded' },
		args: { reactions: entryReactionFixtures }
	});
</script>

<Story name="Signed in" beforeEach={signedIn} />

<Story name="Signed in, no reactions" args={{ reactions: [] }} beforeEach={signedIn} />

<Story name="Signed out" />

<Story name="Signed out, no reactions" args={{ reactions: [] }} />
