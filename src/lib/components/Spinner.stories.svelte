<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Spinner from './Spinner.svelte';

	const { Story } = defineMeta({ title: 'Components/Spinner', component: Spinner });
</script>

<Story name="Default" />
