<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionButton from './ReactionButton.svelte';
	import { userFixture } from '#lib/fixtures';

	const signedIn = mockPage({ data: { user: userFixture } });

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/ReactionButton',
		component: ReactionButton,
		args: { entryId: 'entry00001', isAllowedToReact: true }
	});
</script>

<Story name="Signed out" />

<Story name="Signed in" beforeEach={signedIn} />

<Story name="Already reacted" args={{ isAllowedToReact: false }} beforeEach={signedIn} />
