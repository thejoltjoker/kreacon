<script lang="ts">
	import { CUT_GRID, corruptBlocks, cutTiles } from '#lib/screening/motion';

	let { kind }: { kind: 'in' | 'out' } = $props();

	const tiles = cutTiles();
	const blocks = corruptBlocks();
</script>

<div
	class="pointer-events-none absolute inset-0 z-20 grid"
	style:grid-template-columns="repeat({CUT_GRID.cols}, 1fr)"
>
	{#each tiles as tile, i (i)}
		<div
			class="mo-tile mo-{kind} {tile.pink ? 'bg-bubblegum-500' : 'bg-squid-600'}"
			style:--d="{tile.delayMs}ms"
		></div>
	{/each}
</div>
<div class="pointer-events-none absolute inset-0 z-30">
	{#each blocks as block, i (i)}
		<div
			class="mo-corrupt absolute"
			style:left="{block.x}px"
			style:top="{block.y}px"
			style:width="{block.w}px"
			style:height="{block.h}px"
			style:--a="var(--color-{block.pair[0]})"
			style:--b="var(--color-{block.pair[1]})"
			style:--d="{block.delayMs + (kind === 'in' ? 280 : 0)}ms"
		></div>
	{/each}
</div>
