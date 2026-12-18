<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DiscordButton from './DiscordButton.svelte';

	const { Story } = defineMeta({ title: 'Components/DiscordButton', component: DiscordButton });
</script>

<Story name="Default" />
