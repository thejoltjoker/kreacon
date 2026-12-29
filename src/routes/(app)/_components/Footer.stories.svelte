<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Footer from './Footer.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/Footer',
		component: Footer,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
