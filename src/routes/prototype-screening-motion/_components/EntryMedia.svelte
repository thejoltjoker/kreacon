<!-- PROTOTYPE (#279): what fills the top 1920×984 during an Entry. -->
<script lang="ts">
	import AudioStage from '../../prototype-screening-audio/_components/AudioStage.svelte';
	import Media from '../../prototype-screening-cards/_components/Media.svelte';
	import type { Fixture } from '../../prototype-screening-cards/fixtures';

	let { entry }: { entry: Fixture } = $props();
</script>

{#if entry.type === 'audio'}
	<AudioStage variant="E" {entry} useCapture={false} />
{:else if entry.type === 'archive'}
	<div class="bg-shade-950 absolute inset-0 flex items-center justify-center">
		<div class="text-shade-300 text-center text-3xl">
			Shown live on stage<br /><span class="text-xl">holds until Next</span>
		</div>
	</div>
{:else}
	<Media {entry} />
{/if}
