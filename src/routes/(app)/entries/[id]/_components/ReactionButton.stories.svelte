<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionButton from './ReactionButton.svelte';
	import { userFixture } from '#lib/fixtures';

	const signedIn = {
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { user: userFixture } } }
		}
	};

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/ReactionButton',
		component: ReactionButton,
		args: { entryId: 'entry00001', isAllowedToReact: true }
	});
</script>

<Story name="Signed out" />

<Story name="Signed in" parameters={signedIn} />

<Story name="Already reacted" args={{ isAllowedToReact: false }} parameters={signedIn} />
