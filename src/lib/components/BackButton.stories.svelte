<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import BackButton from './BackButton.svelte';

	const { Story } = defineMeta({ title: 'Components/BackButton', component: BackButton });
</script>

<Story name="Default" />
