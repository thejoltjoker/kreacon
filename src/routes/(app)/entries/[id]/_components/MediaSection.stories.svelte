<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import MediaSection from './MediaSection.svelte';
	import { entryDetailFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/MediaSection',
		component: MediaSection,
		parameters: { layout: 'padded' },
		args: { entry: entryDetailFixture }
	});
</script>

<Story name="Image" />

<Story
	name="Video"
	args={{
		entry: {
			...entryDetailFixture,
			media: { ...entryDetailFixture.media, type: 'video/mp4', name: 'ten-seconds.mp4', url: '' }
		}
	}}
/>

<Story
	name="Audio"
	args={{
		entry: {
			...entryDetailFixture,
			media: { ...entryDetailFixture.media, type: 'audio/mpeg', name: 'loop.mp3', url: '' }
		}
	}}
/>

<Story
	name="Archive with Recording"
	args={{
		entry: {
			...entryDetailFixture,
			recording: { url: '' }
		}
	}}
/>
