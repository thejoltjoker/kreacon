<!--
	PROTOTYPE (#293) variant C "Meter": an 8-bit VU meter. During the Entry the bottom bar holds a
	stack of 8px blocks per top emoji whose height is its live rate (decaying, 1.2 s half-life),
	with a falling peak block. The entry card shows a pixel histogram of totals. Hundreds of
	Reactions just pin the meters: the level is log-scaled, so it saturates instead of flooding.
-->
<script lang="ts">
	import { feed } from '../reactions.svelte';

	let { place, clock }: { place: 'card' | 'bar' | 'overlay'; clock: number } = $props();
	let tq = $derived(Math.floor(clock / 83) * 83);
	const STEPS = 9;
	const color = (i: number) =>
		i >= 7
			? 'bg-bubblegum-500'
			: i >= 5
				? 'bg-bubblegum-400'
				: i >= 3
					? 'bg-squid-400'
					: 'bg-squid-600';

	let peaks: Record<string, { v: number; at: number }> = {};
	function levels(e: string) {
		const lv = Math.ceil(feed.level(e, tq) * STEPS);
		const pk = peaks[e];
		if (!pk || lv >= pk.v) peaks[e] = { v: lv, at: tq };
		const fallen = pk && lv < pk.v ? Math.max(lv, pk.v - Math.floor((tq - pk.at) / 250)) : lv;
		return { lv, peak: fallen };
	}
	let max = $derived(Math.max(1, ...feed.top(6).map(([, n]) => n)));
</script>

{#if place === 'bar'}
	<div class="flex shrink-0 items-end gap-4 self-stretch py-2 pr-4">
		{#each feed.top(6) as [e] (e)}
			{@const { lv, peak } = levels(e)}
			<div class="flex items-end gap-1.5">
				<span class="text-3xl leading-none">{e}</span>
				<div class="flex flex-col-reverse gap-0.5">
					{#each Array.from({ length: STEPS }) as _, i (i)}
						<div
							class="h-1.5 w-4 {i < lv ? color(i) : i === peak - 1 ? 'bg-shade-50' : 'bg-white/5'}"
						></div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
{:else if place === 'card'}
	<div class="flex flex-col gap-3">
		{#each feed.top(5) as [e, n] (e)}
			{@const blocks = Math.max(1, Math.round((n / max) * 28))}
			{@const hot = feed.level(e, tq)}
			<div class="flex items-center gap-4">
				<span class="w-14 text-5xl leading-none">{e}</span>
				<div class="flex gap-1">
					{#each Array.from({ length: blocks }) as _, i (i)}
						<div
							class="h-6 w-6 {i >= blocks - Math.ceil(hot * 4)
								? 'bg-bubblegum-500'
								: 'bg-squid-600'}"
						></div>
					{/each}
				</div>
				<span class="text-3xl font-bold tabular-nums">{n}</span>
			</div>
		{/each}
	</div>
{/if}
