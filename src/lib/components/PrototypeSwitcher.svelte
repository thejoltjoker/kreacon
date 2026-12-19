<script lang="ts">
	import { dev } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let {
		variants,
		names = {},
		param = 'variant'
	}: { variants: string[]; names?: Record<string, string>; param?: string } = $props();

	let current = $derived(page.url.searchParams.get(param) ?? variants[0]);

	function go(step: number) {
		const i = (variants.indexOf(current) + step + variants.length) % variants.length;
		const url = new URL(page.url);
		url.searchParams.set(param, variants[i]);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- keeps the current route, only swaps the query
		goto(url, { replaceState: true, noScroll: true, keepFocus: true });
	}

	function onkeydown(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		if (t.closest('input, textarea, [contenteditable]')) return;
		if (e.key === 'ArrowLeft') go(-1);
		if (e.key === 'ArrowRight') go(1);
	}
</script>

<svelte:window {onkeydown} />

{#if dev}
	<div
		class="fixed bottom-4 left-1/2 z-[9999] flex -translate-x-1/2 items-center gap-3 rounded-full bg-yellow-300 px-3 py-1.5 font-mono text-sm text-black shadow-2xl"
	>
		<button class="px-2" onclick={() => go(-1)} aria-label="Previous variant">←</button>
		<span>{current}{names[current] ? ` (${names[current]})` : ''}</span>
		<button class="px-2" onclick={() => go(1)} aria-label="Next variant">→</button>
	</div>
{/if}
