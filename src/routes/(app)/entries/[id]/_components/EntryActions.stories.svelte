<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryActions from './EntryActions.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/EntryActions',
		component: EntryActions
	});
</script>

<Story name="Default" />
