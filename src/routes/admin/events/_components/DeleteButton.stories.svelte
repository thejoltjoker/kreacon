<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DeleteButton from './DeleteButton.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Events/DeleteButton',
		component: DeleteButton,
		args: { eventId: 1 }
	});
</script>

<Story name="Default" />
