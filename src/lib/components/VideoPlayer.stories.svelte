<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import VideoPlayer from './VideoPlayer.svelte';
	import { mediaFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/VideoPlayer',
		component: VideoPlayer,
		args: { src: mediaFixture.videoUrl, poster: mediaFixture.posterUrl }
	});
</script>

<Story name="Default" />
