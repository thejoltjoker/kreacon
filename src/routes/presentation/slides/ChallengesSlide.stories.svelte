<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ChallengesSlide from './ChallengesSlide.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Presentation/ChallengesSlide',
		component: ChallengesSlide,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
