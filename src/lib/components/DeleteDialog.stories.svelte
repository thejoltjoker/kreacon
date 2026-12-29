<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DeleteDialog from './DeleteDialog.svelte';

	const { Story } = defineMeta({
		title: 'Components/DeleteDialog',
		component: DeleteDialog,
		args: {
			isOpen: true,
			entity: 'Entry',
			text: 'This will permanently delete your Entry and its votes.',
			confirmationText: 'pixelpilot',
			onConfirm: () => {},
			onCancel: () => {}
		},
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
