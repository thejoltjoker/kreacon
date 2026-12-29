<script lang="ts">
	import type { Snippet } from 'svelte';

	const STAGE_WIDTH = 1920;
	const STAGE_HEIGHT = 1080;

	let { children, class: klass = '' }: { children: Snippet; class?: string } = $props();
	let width = $state(STAGE_WIDTH);
	let height = $state(STAGE_HEIGHT);
	const scale = $derived(Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT));
</script>

<div bind:clientWidth={width} bind:clientHeight={height} class="absolute inset-0 bg-black {klass}">
	<div
		class="absolute top-1/2 left-1/2 overflow-hidden bg-black"
		style:width="{STAGE_WIDTH}px"
		style:height="{STAGE_HEIGHT}px"
		style:transform="translate(-50%, -50%) scale({scale})"
	>
		{@render children()}
	</div>
</div>
