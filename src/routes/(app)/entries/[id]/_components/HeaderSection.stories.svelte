<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import HeaderSection from './HeaderSection.svelte';
	import { entryDetailFixture, userFixture } from '#lib/fixtures';

	const viewer = { ...userFixture, id: '00000000-0000-4000-8000-000000000099', username: 'viewer' };

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/HeaderSection',
		component: HeaderSection,
		parameters: { layout: 'padded' },
		args: {
			entry: entryDetailFixture,
			user: viewer,
			isVoted: false,
			isOpenForVoting: true,
			ticketRevoked: false
		}
	});
</script>

<Story name="Viewer" />

<Story name="Voted" args={{ isVoted: true }} />

<Story name="Voting closed" args={{ isOpenForVoting: false }} />

<Story name="Owner, published" args={{ user: userFixture }} />

<Story
	name="Owner, pending"
	args={{ user: userFixture, entry: { ...entryDetailFixture, status: 'pending' } }}
/>

<Story
	name="Owner, rejected"
	args={{ user: userFixture, entry: { ...entryDetailFixture, status: 'rejected' } }}
/>

<Story name="Owner, ticket revoked" args={{ user: userFixture, ticketRevoked: true }} />

<Story
	name="Long content"
	args={{
		entry: {
			...entryDetailFixture,
			title: 'An exceptionally long entry title that wraps across several lines on narrow screens',
			category: { ...entryDetailFixture.category, name: 'A very long category name' }
		}
	}}
/>
