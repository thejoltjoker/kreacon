<script lang="ts">
	import type { Fixture } from '../fixtures';

	let {
		entry,
		blur = 25,
		opacity = 0.25,
		fit = 'cover'
	}: { entry: Fixture; blur?: number; opacity?: number; fit?: 'cover' | 'contain' } = $props();

	let failed = $state(false);
	let src = $derived(entry.preview);
</script>

<div class="absolute inset-0 overflow-hidden bg-black">
	{#if src && !failed}
		<img
			{src}
			alt=""
			onerror={() => (failed = true)}
			class="absolute -inset-[5%] h-[110%] w-[110%]"
			style:object-fit={fit}
			style:filter={blur ? `blur(${blur}px)` : undefined}
			style:opacity
			style:image-rendering={entry.pixelated ? 'pixelated' : undefined}
		/>
	{:else}
		<div
			class="absolute inset-0"
			style:opacity={Math.max(opacity, 0.5)}
			style="background: radial-gradient(ellipse at 30% 40%, var(--color-squid-700), transparent 60%), radial-gradient(ellipse at 75% 70%, var(--color-bubblegum-800), transparent 55%), var(--color-shade-950);"
		></div>
	{/if}
</div>
