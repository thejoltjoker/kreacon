<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import GoogleButton from './GoogleButton.svelte';

	const { Story } = defineMeta({ title: 'Components/GoogleButton', component: GoogleButton });
</script>

<Story name="Default" />
