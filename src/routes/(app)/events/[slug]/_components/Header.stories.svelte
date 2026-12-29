<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Header from './Header.svelte';
	import { eventPageFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/Header',
		component: Header,
		parameters: { layout: 'padded' },
		args: { event: eventPageFixture }
	});
</script>

<Story name="Default" />

<Story
	name="Long content"
	args={{
		event: {
			...eventPageFixture,
			name: 'The International Kreacon Festival of Digital Arts, Music and Moving Pictures',
			tagline:
				'A very long tagline that keeps going to check how the header wraps on narrow screens and wide ones alike.'
		}
	}}
/>
