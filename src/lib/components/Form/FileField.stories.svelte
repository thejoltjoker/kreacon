<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { superForm } from 'sveltekit-superforms';
	import FileField from './FileField.svelte';
	import { invalidMusicTrackFormFixture, musicTrackFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/FileField',
		component: FileField
	});
</script>

<Story name="Music track">
	{#snippet template(args)}
		{@const form = superForm(musicTrackFormFixture)}
		<FileField
			{...args}
			field="track"
			label="Music track (mp3 or wav)"
			mediaType="audio"
			behavior="standard"
			superform={form}
		/>
	{/snippet}
</Story>

<Story name="Music track error">
	{#snippet template(args)}
		{@const form = superForm(invalidMusicTrackFormFixture)}
		<FileField
			{...args}
			field="track"
			label="Music track (mp3 or wav)"
			mediaType="audio"
			behavior="standard"
			superform={form}
		/>
	{/snippet}
</Story>
