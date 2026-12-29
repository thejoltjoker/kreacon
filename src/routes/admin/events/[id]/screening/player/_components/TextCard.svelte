<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CardMotion } from '#lib/screening/motion';
	import MotionFrame from './MotionFrame.svelte';

	let { children, motion }: { children: Snippet; motion?: CardMotion } = $props();
</script>

<MotionFrame {motion}>
	<div
		class="bg-shade-950 absolute inset-0 flex flex-col items-center justify-center gap-12 text-center text-white"
	>
		{@render children()}
	</div>
</MotionFrame>
