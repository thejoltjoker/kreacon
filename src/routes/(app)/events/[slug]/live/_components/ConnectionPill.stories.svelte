<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ConnectionPill from './ConnectionPill.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Events/Live/ConnectionPill',
		component: ConnectionPill
	});
</script>

<Story name="Live" args={{ status: 'live' }} />

<Story name="Slow connection" args={{ status: 'slow' }} />

<Story name="Reconnecting" args={{ status: 'offline' }} />
