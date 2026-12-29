<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TechStackSlide from './TechStackSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/TechStackSlide',
		component: TechStackSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
