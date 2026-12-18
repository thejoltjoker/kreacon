<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Image from './Image.svelte';
	import { mediaFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Image',
		component: Image,
		args: { src: mediaFixture.imageUrl, alt: 'Pixel art entry' }
	});
</script>

<Story name="Default" />
