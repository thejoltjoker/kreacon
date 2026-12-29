<script module lang="ts">
	import { companionViewProps, companionViewerFixture } from '#lib/fixtures';
	import { defineMeta } from '@storybook/sveltekit';
	import CompanionView from './CompanionView.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Events/Live/CompanionView',
		component: CompanionView,
		parameters: { layout: 'centered', docs: { story: { height: '900px' } } },
		args: { ...companionViewProps, onAir: { kind: 'entry', entryId: 'QuietLoudHeron' } }
	});
</script>

<Story name="Pre-show" args={{ onAir: { kind: 'pre-show' } }} />

<Story
	name="Pre-show, signed out"
	args={{
		onAir: { kind: 'pre-show' },
		viewer: { ...companionViewerFixture, signedIn: false, verified: false }
	}}
/>

<Story
	name="Category"
	args={{ onAir: { kind: 'category', name: 'Prerendered Music', n: 4, total: 5 } }}
/>

<Story name="Entry" />

<Story name="Entry, slow connection" args={{ status: 'slow' }} />

<Story name="Entry, reconnecting (Vote and Reactions disabled)" args={{ status: 'offline' }} />

<Story name="Outro" args={{ onAir: { kind: 'outro' } }} />

<Story name="Off" args={{ onAir: { kind: 'off' } }} />

<Story
	name="Viewer signed out"
	args={{ viewer: { ...companionViewerFixture, signedIn: false, verified: false } }}
/>

<Story name="Viewer unverified" args={{ viewer: { ...companionViewerFixture, verified: false } }} />

<Story
	name="Viewer without a Ticket"
	args={{ viewer: { ...companionViewerFixture, voteTicket: 'missing' } }}
/>

<Story name="Voting closed" args={{ viewer: { ...companionViewerFixture, votingOpen: false } }} />
