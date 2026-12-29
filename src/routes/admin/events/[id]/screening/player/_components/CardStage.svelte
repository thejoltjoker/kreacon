<script lang="ts">
	import type { Snippet } from 'svelte';
	import StageFrame from './StageFrame.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="relative aspect-video w-full max-w-[1280px] bg-black">
	<StageFrame>{@render children()}</StageFrame>
</div>
