<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import CheckInDialog from './CheckInDialog.svelte';

	const { Story } = defineMeta({
		title: 'Components/CheckInDialog',
		component: CheckInDialog
	});
</script>

<Story name="Default" args={{ eventName: 'Beacon 2026', open: true }} />
