<script lang="ts">
	// PROTOTYPE: floating variant switcher. Delete with the prototype.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let { variants }: { variants: { key: string; name: string }[] } = $props();
	const current = $derived(page.url.searchParams.get('variant') ?? variants[0].key);
	const index = $derived(
		Math.max(
			0,
			variants.findIndex((v) => v.key === current)
		)
	);

	function go(delta: number) {
		const next = variants[(index + delta + variants.length) % variants.length];
		const url = new URL(page.url.href);
		url.searchParams.set('variant', next.key);
		goto(url, { replaceState: true });
	}
	function exit() {
		const url = new URL(page.url.href);
		url.searchParams.delete('variant');
		goto(url, { replaceState: true });
	}
	function onkeydown(e: KeyboardEvent) {
		const el = e.target as HTMLElement;
		if (el.closest('input, textarea, [contenteditable]')) return;
		if (e.key === 'ArrowLeft') go(-1);
		if (e.key === 'ArrowRight') go(1);
	}
</script>

<svelte:window {onkeydown} />

<div
	class="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-xl"
>
	<button onclick={() => go(-1)} aria-label="Previous variant">←</button>
	<span>{variants[index].key} ({variants[index].name})</span>
	<button onclick={() => go(1)} aria-label="Next variant">→</button>
	<button onclick={exit} class="ml-2 text-xs underline">exit</button>
</div>
