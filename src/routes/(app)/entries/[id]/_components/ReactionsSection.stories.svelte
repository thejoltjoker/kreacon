<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionsSection from './ReactionsSection.svelte';
	import { entryReactionFixtures, userFixture } from '#lib/fixtures';

	const signedIn = {
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { user: userFixture } } }
		}
	};

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/ReactionsSection',
		component: ReactionsSection,
		parameters: { layout: 'padded' },
		args: { reactions: entryReactionFixtures }
	});
</script>

<Story name="Signed in" parameters={signedIn} />

<Story name="Signed in, no reactions" args={{ reactions: [] }} parameters={signedIn} />

<Story name="Signed out" />

<Story name="Signed out, no reactions" args={{ reactions: [] }} />
