<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import NoticeCard from './NoticeCard.svelte';

	const { Story } = defineMeta({
		title: 'Components/NoticeCard',
		component: NoticeCard,
		args: { message: 'Uploads are slow right now. We are working on it.' }
	});
</script>

<Story name="Info" args={{ level: 'info' }} />

<Story name="Warning" args={{ level: 'warning' }} />

<Story
	name="Outage"
	args={{ level: 'outage', message: 'Submitting is down. Please try again later.' }}
/>

<Story
	name="Long message"
	args={{ level: 'warning', message: 'Uploads are failing for some people. '.repeat(12) }}
/>
