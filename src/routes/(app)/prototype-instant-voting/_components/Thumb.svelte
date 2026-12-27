<!-- PROTOTYPE (#292): an Entry's Preview, or the shared synthwave still for audio without artwork. -->
<script lang="ts">
	import type { Entry } from '../sim.svelte';
	let {
		entry,
		class: cls = '',
		contain = false
	}: { entry: Entry; class?: string; contain?: boolean } = $props();
</script>

{#if entry.preview}
	<div class="relative overflow-hidden bg-black {cls}">
		{#if contain}
			<img
				src={entry.preview}
				alt=""
				class="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
			/>
		{/if}
		<img
			src={entry.preview}
			alt={entry.title}
			class="relative h-full w-full {contain ? 'object-contain' : 'object-cover'}"
			style={entry.pixelated ? 'image-rendering:pixelated' : ''}
		/>
	</div>
{:else}
	<div
		class="relative grid place-items-center overflow-hidden {cls}"
		style="background:linear-gradient(#1a0533 0%,#5b1a6b 55%,#ff3d8b 56%,#120321 57%,#120321 100%)"
	>
		<div
			class="absolute top-[22%] size-[38%] rounded-full"
			style="background:linear-gradient(#ffd23f,#ff3d8b)"
		></div>
	</div>
{/if}
