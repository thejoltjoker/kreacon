<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Dialog from './Dialog.svelte';

	const { Story } = defineMeta({
		title: 'Components/Dialog',
		component: Dialog,
		args: { open: true, buttonText: 'Open dialog' },
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<Dialog {...args}>
			{#snippet title()}Rules{/snippet}
			{#snippet description()}Each Category allows one Entry per user.{/snippet}
		</Dialog>
	{/snippet}
</Story>
