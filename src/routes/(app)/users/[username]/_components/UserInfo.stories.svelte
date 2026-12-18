<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import UserInfo from './UserInfo.svelte';
	import { profileUserFixture } from '#lib/fixtures';

	const profileUser = { ...profileUserFixture, ticketCount: 3, entryCount: 12 };

	const { Story } = defineMeta({
		title: 'Routes/Profile/UserInfo',
		component: UserInfo,
		args: { user: profileUser }
	});
</script>

<Story name="Default" />

<Story name="No activity" args={{ user: { ...profileUser, ticketCount: 0, entryCount: 0 } }} />

<Story
	name="Long username"
	args={{ user: { ...profileUser, username: 'averyveryverylongusernamethatkeepsgoing' } }}
/>
