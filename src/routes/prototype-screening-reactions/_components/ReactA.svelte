<!--
	PROTOTYPE (#293) variant A "Tally": Reactions are counted, not flown. During the Entry the
	bottom bar carries the top 5 emoji with counts; each arrival bumps its emoji in hard steps and a
	new emoji lands pixelated. The entry card shows a bigger tally under Author and Category.
	Throttling is free: every Reaction just moves a number; bumps can't stack faster than a frame.
-->
<script lang="ts">
	import { feed } from '../reactions.svelte';

	let { place, clock }: { place: 'card' | 'bar' | 'overlay'; clock: number } = $props();
	let tq = $derived(Math.floor(clock / 80) * 80);

	function bump(e: string) {
		const d = tq - (feed.bumped[e] ?? -1e9);
		return d < 80 ? 1.35 : d < 160 ? 1.15 : 1;
	}
	const fresh = (e: string) => tq - (feed.firstSeen[e] ?? -1e9) < 240;
</script>

{#if place === 'bar'}
	<div class="flex shrink-0 items-center gap-5 pr-4">
		{#each feed.top(5) as [e, n] (e)}
			<div class="flex items-center gap-2" style:filter={fresh(e) ? 'url(#r-px4)' : 'none'}>
				<span class="inline-block text-4xl leading-none" style:transform="scale({bump(e)})">
					{e}
				</span>
				<span class="text-xl font-bold tabular-nums">{n}</span>
			</div>
		{/each}
	</div>
{:else if place === 'card'}
	<div class="flex flex-wrap items-center gap-10">
		{#each feed.top(6) as [e, n] (e)}
			<div class="flex items-center gap-3" style:filter={fresh(e) ? 'url(#r-px6)' : 'none'}>
				<span class="inline-block text-6xl leading-none" style:transform="scale({bump(e)})">
					{e}
				</span>
				<span class="text-4xl font-bold tabular-nums">{n}</span>
			</div>
		{/each}
	</div>
{/if}
