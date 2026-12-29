<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import IntroSlide from './IntroSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/IntroSlide',
		component: IntroSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
