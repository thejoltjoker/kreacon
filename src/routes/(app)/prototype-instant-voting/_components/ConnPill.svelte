<!-- PROTOTYPE (#292): live / polling / offline indicator. -->
<script lang="ts">
	import { sim } from '../sim.svelte';
	let { class: cls = '' }: { class?: string } = $props();
	const label = { live: 'Live', polling: 'Live', offline: 'Reconnecting…' };
	const dot = { live: 'bg-green-500', polling: 'bg-tertiary', offline: 'bg-destructive' };
</script>

<span class="gap-2xs inline-flex items-center text-sm {cls}">
	<span class="relative flex size-2.5">
		{#if sim.conn !== 'offline'}
			<span
				class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 {dot[
					sim.conn
				]}"
			></span>
		{/if}
		<span class="relative inline-flex size-2.5 rounded-full {dot[sim.conn]}"></span>
	</span>
	{label[sim.conn]}
	{#if sim.conn === 'polling'}<span class="text-shade-300">(slow connection)</span>{/if}
</span>
