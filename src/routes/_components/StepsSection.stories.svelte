<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import StepsSection from './StepsSection.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/StepsSection',
		component: StepsSection,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
