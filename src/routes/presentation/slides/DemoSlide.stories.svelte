<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DemoSlide from './DemoSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/DemoSlide',
		component: DemoSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
