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
	<CardStage>
		<AudioStage
			src={screeningChiptuneUrl}
			artworkUrl={screeningSquareFixture}
			onended={noop}
			onfailed={noop}
		/>
	</CardStage>
</Story>

<Story name="Without artwork">
	<CardStage>
		<AudioStage src={screeningChiptuneUrl} artworkUrl={null} onended={noop} onfailed={noop} />
	</CardStage>
</Story>

<Story name="Paused">
	<CardStage>
		<AudioStage
			src={screeningChiptuneUrl}
			artworkUrl={screeningSquareFixture}
			paused
			onended={noop}
			onfailed={noop}
		/>
	</CardStage>
</Story>
