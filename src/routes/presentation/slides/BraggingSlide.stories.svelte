<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import BraggingSlide from './BraggingSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/BraggingSlide',
		component: BraggingSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
