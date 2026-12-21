<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ChangesSlide from './ChangesSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/ChangesSlide',
		component: ChangesSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
