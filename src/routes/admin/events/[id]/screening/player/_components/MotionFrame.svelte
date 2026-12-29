<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CardMotion } from '#lib/screening/motion';
	import CutLayers from './CutLayers.svelte';
	import PixelFilters from './PixelFilters.svelte';
	import './motion.css';

	let { motion, children }: { motion?: CardMotion; children: Snippet } = $props();
</script>

<div class="absolute inset-0 {motion ? 'mo-root' : ''}">
	{@render children()}
	{#if motion}
		<PixelFilters />
		<CutLayers kind="in" />
		{#if motion.out}<CutLayers kind="out" />{/if}
	{/if}
</div>
