<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import WhySlide from './WhySlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/WhySlide',
		component: WhySlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
