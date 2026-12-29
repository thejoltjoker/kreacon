<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div
	class="bg-shade-950 absolute inset-0 flex flex-col items-center justify-center gap-12 text-center text-white"
>
	{@render children()}
</div>
