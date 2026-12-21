<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import InfoSection from './InfoSection.svelte';
	import { adminFixture, entryDetailFixture, entryVoteFixture, userFixture } from '#lib/fixtures';

	const viewer = { ...userFixture, id: '00000000-0000-4000-8000-000000000099', username: 'viewer' };

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/InfoSection',
		component: InfoSection,
		parameters: { layout: 'padded' },
		args: {
			entry: entryDetailFixture,
			user: viewer,
			isVoted: false,
			isOpenForVoting: true
		}
	});
</script>

<Story name="Viewer" />

<Story name="Signed out" args={{ user: null }} />

<Story
	name="Voted"
	args={{ isVoted: true, entry: { ...entryDetailFixture, votes: [entryVoteFixture] } }}
/>

<Story name="Voting closed" args={{ isOpenForVoting: false }} />

<Story name="Owner" args={{ user: userFixture }} />

<Story name="Admin" args={{ user: adminFixture }} />

<Story
	name="No description or reactions"
	args={{ entry: { ...entryDetailFixture, description: null, reactions: [] } }}
/>

<Story
	name="Long description"
	args={{
		entry: { ...entryDetailFixture, description: (entryDetailFixture.description ?? '').repeat(12) }
	}}
/>
