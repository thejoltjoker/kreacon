<script lang="ts">
	import type { Fixture } from '../fixtures';

	let { entry }: { entry: Fixture } = $props();
	let failed = $state(false);
</script>

<div class="absolute inset-0 flex items-center justify-center bg-black">
	{#if entry.type === 'video' && entry.media}
		<video src={entry.media} autoplay muted loop playsinline class="h-full w-full object-contain"
		></video>
	{:else if entry.type === 'image' && entry.media && !failed}
		<img
			src={entry.media}
			alt=""
			onerror={() => (failed = true)}
			class="h-full w-full object-contain"
			style:image-rendering={entry.pixelated ? 'pixelated' : undefined}
		/>
	{:else}
		<div class="text-shade-400 text-center font-mono text-3xl">
			{entry.type} Entry<br />
			<span class="text-xl">
				{entry.type === 'audio'
					? 'how it is shown: "How is an audio Entry shown on screen?"'
					: 'shown live or via pre-recorded video (open on the map)'}
			</span>
		</div>
	{/if}
</div>
