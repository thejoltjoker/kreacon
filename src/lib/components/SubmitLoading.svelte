<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { LoaderCircleIcon } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let {
		loading = false,
		status,
		disabled = false,
		children
	}: {
		loading?: boolean;
		status: string;
		disabled?: boolean;
		children: Snippet;
	} = $props();
</script>

<div class="gap-sm flex w-full flex-col">
	<Button type="submit" disabled={disabled || loading} aria-busy={loading}>
		{@render children()}
	</Button>
	<p class="text-shade-300 gap-xs flex items-center justify-center text-sm" role="status">
		{#if loading}
			<LoaderCircleIcon class="text-primary size-5 animate-spin" aria-hidden="true" />
			{status}
		{/if}
	</p>
</div>
