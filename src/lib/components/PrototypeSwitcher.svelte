<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ChevronLeftIcon, ChevronRightIcon } from '@lucide/svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	let {
		variants,
		labels,
		current
	}: {
		variants: string[];
		labels: Record<string, string>;
		current: string;
	} = $props();

	const index = $derived(Math.max(0, variants.indexOf(current)));

	const go = (next: string) => {
		const params = new SvelteURLSearchParams(page.url.searchParams.toString());
		params.set('variant', next);
		// @ts-expect-error TODO: Find correct solution to use resolve with search params
		goto(resolve(`${page.url.pathname}?${params.toString()}`), { replace: true, reset: false });
	};

	const cycle = (delta: number) => {
		const next = variants[(index + delta + variants.length) % variants.length];
		go(next);
	};

	const onKeydown = (event: KeyboardEvent) => {
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.closest('input, textarea, select, [contenteditable="true"]') ?? false)
		) {
			return;
		}
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			cycle(-1);
		}
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			cycle(1);
		}
	};
</script>

<svelte:window onkeydown={onKeydown} />

<div
	class="border-shade-400 bg-shade-900 fixed bottom-6 left-1/2 z-50 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-full border px-2 py-1 text-white shadow-lg"
>
	<button
		type="button"
		class="hover:bg-shade-700 rounded-full p-2"
		aria-label="Previous variant"
		onclick={() => cycle(-1)}
	>
		<ChevronLeftIcon class="size-5" />
	</button>
	<p class="min-w-56 px-2 text-center text-sm font-bold">
		{current}
		<span class="text-shade-300 font-normal">({labels[current] ?? current})</span>
	</p>
	<button
		type="button"
		class="hover:bg-shade-700 rounded-full p-2"
		aria-label="Next variant"
		onclick={() => cycle(1)}
	>
		<ChevronRightIcon class="size-5" />
	</button>
</div>
