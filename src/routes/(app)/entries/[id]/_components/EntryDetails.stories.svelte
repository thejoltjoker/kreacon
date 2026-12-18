<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryDetails from './EntryDetails.svelte';
	import { entryDetailFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/EntryDetails',
		component: EntryDetails,
		parameters: { layout: 'padded' },
		args: { entry: entryDetailFixture }
	});
</script>

<Story name="Default" />

<Story
	name="Long content"
	args={{
		entry: {
			...entryDetailFixture,
			title: 'An exceptionally long entry title that wraps across several lines on narrow screens',
			category: { ...entryDetailFixture.category, name: 'A very long category name' },
			user: { ...entryDetailFixture.user, username: 'a_really_long_username_here' }
		}
	}}
/>

<Story
	name="Without avatar"
	args={{ entry: { ...entryDetailFixture, user: { ...entryDetailFixture.user, avatar: null } } }}
/>
