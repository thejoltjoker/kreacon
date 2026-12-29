<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EventFilterBar from './EventFilterBar.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EventFilterBar',
		component: EventFilterBar
	});
</script>

<Story name="Default" />
