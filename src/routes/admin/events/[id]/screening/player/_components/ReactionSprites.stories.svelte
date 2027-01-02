<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningEntryCardFixture, screeningLandscapeFixture } from '#lib/fixtures';
	import { createReactionQueue } from '#lib/screening/reactionQueue';
	import type { ReactionFeed } from '#lib/screening/reactionSprites';
	import CardStage from './CardStage.svelte';
	import EntryCard from './EntryCard.svelte';
	import EntryStage from './EntryStage.svelte';
	import ScreeningMedia from './ScreeningMedia.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/ReactionSprites',
		component: EntryStage,
		parameters: { layout: 'fullscreen' }
	});

	const EMOJI = ['🔥', '👏', '😍', '🎉', '🤯', '💯', '😂', '🚀'];
	const { eventName, previewUrl, entryId, ...base } = screeningEntryCardFixture;

	function fakeFeed({
		perSecond,
		seconds,
		frozen = false
	}: {
		perSecond: number;
		seconds: number;
		frozen?: boolean;
	}): ReactionFeed {
		const queue = createReactionQueue();
		const startedAt = performance.now();
		const stopAt = startedAt + seconds * 1000;
		let sent = 0;
		const timer = setInterval(() => {
			if (performance.now() > stopAt) return clearInterval(timer);
			for (let i = 0; i < perSecond / 10; i++) {
				queue.push({ entryId, value: EMOJI[sent++ % EMOJI.length] });
			}
		}, 100);
		return { queue, elapsedMs: () => (frozen ? 3000 : performance.now() - startedAt) };
	}

	const noop = () => {};
</script>

{#snippet still()}
	<ScreeningMedia
		mediaType="image"
		mediaUrl={screeningLandscapeFixture}
		recordingUrl={null}
		previewUrl={screeningLandscapeFixture}
		onended={noop}
		onfailed={noop}
	/>
{/snippet}

<Story name="Entry card, steady feed">
	{#snippet template()}
		<CardStage>
			<EntryCard
				{eventName}
				{previewUrl}
				{entryId}
				{...base}
				reactions={fakeFeed({ perSecond: 6, seconds: 600 })}
			/>
		</CardStage>
	{/snippet}
</Story>

<Story name="Entry card, 300 Reactions in 1 s">
	{#snippet template()}
		<CardStage>
			<EntryCard
				{eventName}
				{previewUrl}
				{entryId}
				{...base}
				reactions={fakeFeed({ perSecond: 300, seconds: 1 })}
			/>
		</CardStage>
	{/snippet}
</Story>

<Story name="Bar slot, steady feed">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base} reactions={fakeFeed({ perSecond: 6, seconds: 600 })}>
				{@render still()}
			</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Bar slot, 300 Reactions in 1 s">
	{#snippet template()}
		<CardStage>
			<EntryStage {entryId} {...base} reactions={fakeFeed({ perSecond: 300, seconds: 1 })}>
				{@render still()}
			</EntryStage>
		</CardStage>
	{/snippet}
</Story>

<Story name="Paused, sprites frozen">
	{#snippet template()}
		<CardStage>
			<EntryCard
				{eventName}
				{previewUrl}
				{entryId}
				{...base}
				reactions={fakeFeed({ perSecond: 8, seconds: 600, frozen: true })}
			/>
		</CardStage>
	{/snippet}
</Story>
