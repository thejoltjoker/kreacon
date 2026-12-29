<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { page } from '$app/state';
	import ProfileHeader from './ProfileHeader.svelte';
	import { profileUserFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Profile/ProfileHeader',
		component: ProfileHeader,
		parameters: { docs: { story: { inline: false } } }
	});
</script>

<Story
	name="Default"
	beforeEach={() => {
		page.data = { user: profileUserFixture };
	}}
/>

<Story
	name="Long username"
	beforeEach={() => {
		page.data = {
			user: { ...profileUserFixture, username: 'a_very_long_username_that_keeps_going_and_going' }
		};
	}}
/>

<Story
	name="Signed out"
	beforeEach={() => {
		page.data = { user: null };
	}}
/>
