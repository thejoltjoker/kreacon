<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { page } from '$app/state';
	import GeneralSection from './GeneralSection.svelte';
	import { profileUserFixture, userFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Profile/GeneralSection',
		component: GeneralSection,
		parameters: { docs: { story: { inline: false } } }
	});
</script>

<Story
	name="Verified"
	beforeEach={() => {
		page.data = { user: profileUserFixture, userForm: userFormFixture };
	}}
/>

<Story
	name="Unverified"
	beforeEach={() => {
		page.data = {
			user: { ...profileUserFixture, emailVerifiedAt: null },
			userForm: userFormFixture
		};
	}}
/>

<Story
	name="Long username"
	beforeEach={() => {
		const username = 'a_very_long_username_that_keeps_going_and_going_and_going';
		page.data = {
			user: { ...profileUserFixture, username },
			userForm: { ...userFormFixture, data: { ...userFormFixture.data, username } }
		};
	}}
/>
