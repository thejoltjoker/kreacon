<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ImageUpload from './ImageUpload.svelte';

	const sampleImage =
		'data:image/svg+xml;utf8,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192"><rect width="192" height="192" fill="#7c3aed"/><circle cx="96" cy="80" r="36" fill="#ede9fe"/></svg>'
		);

	const { Story } = defineMeta({
		title: 'Routes/Profile/ImageUpload',
		component: ImageUpload,
		args: { imageUrl: null, setImageUrl: () => {} }
	});
</script>

<Story name="Empty" />

<Story name="With image" args={{ imageUrl: sampleImage }} />
