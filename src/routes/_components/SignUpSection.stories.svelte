<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import SignUpSection from './SignUpSection.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/SignUpSection',
		component: SignUpSection,
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Default" />
