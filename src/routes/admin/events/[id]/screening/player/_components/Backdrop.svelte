<script lang="ts">
	let {
		src,
		blur = 40,
		opacity = 0.4
	}: { src: string | null; blur?: number; opacity?: number } = $props();

	let failedSrc = $state<string | null>(null);
</script>

<div class="absolute inset-0 overflow-hidden bg-black">
	{#if src && failedSrc !== src}
		<img
			{src}
			alt=""
			onerror={() => (failedSrc = src)}
			class="absolute -inset-[5%] h-[110%] w-[110%] object-cover"
			style:filter="blur({blur}px)"
			style:opacity
		/>
	{:else}
		<div
			class="absolute inset-0 opacity-50"
			style="background: radial-gradient(ellipse at 30% 40%, var(--color-squid-700), transparent 60%), radial-gradient(ellipse at 75% 70%, var(--color-bubblegum-800), transparent 55%), var(--color-shade-950);"
		></div>
	{/if}
</div>
