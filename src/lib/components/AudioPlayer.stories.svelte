<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AudioPlayer from './AudioPlayer.svelte';
	import { mediaFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/AudioPlayer',
		component: AudioPlayer,
		args: { src: mediaFixture.audioUrl, poster: mediaFixture.posterUrl },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Default" />
