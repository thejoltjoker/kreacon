<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { screeningChiptuneUrl, screeningSquareFixture } from '#lib/fixtures';
	import AudioStage from './AudioStage.svelte';
	import CardStage from './CardStage.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/AudioStage',
		component: AudioStage,
		parameters: { layout: 'fullscreen' }
	});

	const noop = () => {};
</script>

<Story name="With artwork">
	{#snippet template()}
		<CardStage>
			<AudioStage
				src={screeningChiptuneUrl}
				artworkUrl={screeningSquareFixture}
				onended={noop}
				onfailed={noop}
			/>
		</CardStage>
	{/snippet}
</Story>

<Story name="Without artwork">
	{#snippet template()}
		<CardStage>
			<AudioStage src={screeningChiptuneUrl} artworkUrl={null} onended={noop} onfailed={noop} />
		</CardStage>
	{/snippet}
</Story>

<Story name="Paused">
	{#snippet template()}
		<CardStage>
			<AudioStage
				src={screeningChiptuneUrl}
				artworkUrl={screeningSquareFixture}
				paused
				onended={noop}
				onfailed={noop}
			/>
		</CardStage>
	{/snippet}
</Story>
