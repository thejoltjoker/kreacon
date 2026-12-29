<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import VoteButton from './VoteButton.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/VoteButton',
		component: VoteButton,
		args: { id: 'entry00001', isSignedIn: true, isVoted: false, isOpenForVoting: true }
	});
</script>

<Story name="Open for voting" />

<Story name="Voted" args={{ isVoted: true }} />

<Story name="Voting closed" args={{ isOpenForVoting: false }} />

<Story name="Signed out" args={{ isSignedIn: false }} />

<Story name="Needs a Ticket" args={{ voteTicket: 'missing', eventName: 'Beacon 2026' }} />

<Story name="Ticket revoked" args={{ voteTicket: 'revoked', eventName: 'Beacon 2026' }} />
