<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EmojiPicker from './EmojiPicker.svelte';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Components/EmojiPicker',
		component: EmojiPicker,
		args: { open: true, handleSubmit: () => {} },
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<EmojiPicker {...args}>
			{#snippet trigger(props)}
				<Button {...props}>React</Button>
			{/snippet}
		</EmojiPicker>
	{/snippet}
</Story>
