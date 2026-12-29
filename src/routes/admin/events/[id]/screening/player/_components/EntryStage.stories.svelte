<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import {
		screeningEntryCardFixture,
		screeningLandscapeFixture,
		screeningLongEntryCardFixture,
		screeningPortraitFixture,
		screeningWideFixture
	} from '#lib/fixtures';
	import CardStage from './CardStage.svelte';
	import EntryStage from './EntryStage.svelte';
	import ScreeningMedia from './ScreeningMedia.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/EntryStage',
		component: EntryStage,
		parameters: { layout: 'fullscreen' }
	});

	const noop = () => {};
	const {
		eventName: _eventName,
		previewUrl: _previewUrl,
		entryId,
		...base
	} = screeningEntryCardFixture;
	const { eventName: _e, previewUrl: _p, entryId: longId, ...long } = screeningLongEntryCardFixture;
</script>

{#snippet still(url: string)}
	<ScreeningMedia
		mediaType="image"
		mediaUrl={url}
		recordingUrl={null}
		previewUrl={url}
		onended={noop}
		onfailed={noop}
	/>
{/snippet}

<Story name="Landscape image">
	<CardStage>
		<EntryStage {entryId} {...base}>{@render still(screeningLandscapeFixture)}</EntryStage>
	</CardStage>
</Story>

<Story name="Portrait image">
	<CardStage>
		<EntryStage {entryId} {...base}>{@render still(screeningPortraitFixture)}</EntryStage>
	</CardStage>
</Story>

<Story name="Very wide video frame">
	<CardStage>
		<EntryStage {entryId} {...base}>{@render still(screeningWideFixture)}</EntryStage>
	</CardStage>
</Story>

<Story name="Long title, author and Category">
	<CardStage>
		<EntryStage entryId={longId} {...long}>{@render still(screeningLandscapeFixture)}</EntryStage>
	</CardStage>
</Story>
