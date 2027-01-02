<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import {
		screeningEntryCardFixture,
		screeningLandscapeFixture,
		screeningLongEntryCardFixture,
		screeningPortraitFixture,
		screeningWideFixture
	} from '#lib/fixtures';
	import { motionAt } from '#lib/screening/motion';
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

	const motion = motionAt(2500, 5000);
	const leaving = motionAt(4800, 5000);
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

<Story name="Landscape image (motion off)">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base}>{@render still(screeningLandscapeFixture)}</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Portrait image">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base}>{@render still(screeningPortraitFixture)}</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Very wide video frame">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base}>{@render still(screeningWideFixture)}</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Long title, author and Category">
	{#snippet template()}
		<CardStage>
			<EntryStage entryId={longId} {...long}>{@render still(screeningLandscapeFixture)}</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Motion">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base} {motion}>
				{@render still(screeningLandscapeFixture)}
			</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Motion, holds until Next">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base} motion={motionAt(2500, null)}>
				{@render still(screeningLandscapeFixture)}
			</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Motion, leaving">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base} motion={leaving}>
				{@render still(screeningLandscapeFixture)}
			</EntryStage>
		</CardStage>
	{/snippet}
</Story>
