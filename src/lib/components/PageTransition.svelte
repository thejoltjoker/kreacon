<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';

	let {
		children,
		key,
		class: className,
		duration = 100
	}: { children: Snippet; key: string; class?: string; duration?: number } = $props();

	let root: HTMLDivElement | undefined = $state();

	function removeFields(node: HTMLElement | undefined) {
		if (!node) return;
		for (const field of node.querySelectorAll('input, textarea, select')) {
			field.remove();
		}
	}

	onNavigate((navigation) => {
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		removeFields(root);
	});
</script>

{#key key}
	<div
		bind:this={root}
		class={className}
		in:fade={{ duration: duration, delay: duration }}
		out:fade={{ duration: duration }}
		onoutrostart={(event) => {
			if (event.currentTarget instanceof HTMLElement) removeFields(event.currentTarget);
		}}
	>
		{@render children()}
	</div>
{/key}
