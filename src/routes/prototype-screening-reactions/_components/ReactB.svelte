<!--
	PROTOTYPE (#293) variant B "Rise": every shown Reaction is a pixelated emoji sprite that rises
	in 8px / 12 fps steps on a sine wobble. On the entry card they climb a lane on the right edge;
	during the Entry they rise inside a reserved 360px pocket in the bottom bar and burst into
	pixels at its top edge, so they never cross the media. Throttled by the sprite cap and rate.
-->
<script lang="ts">
	import { feed, type Sprite } from '../reactions.svelte';

	let { place, clock }: { place: 'card' | 'bar' | 'overlay'; clock: number } = $props();
	let tq = $derived(Math.floor(clock / 83) * 83);
	const snap = (v: number) => Math.round(v / 8) * 8;

	function lane(s: Sprite) {
		const p = Math.min(1, (tq - s.at) / feed.life);
		const x = 1640 + s.seed * 160 + Math.sin(p * 9 + s.seed * 20) * 32;
		const y = 1080 - 72 - p * 900;
		return { x: snap(x), y: snap(y), o: p > 0.85 ? 0 : 1, size: 64 + Math.round(s.seed * 2) * 16 };
	}

	const POCKET = 900;
	function pocket(s: Sprite) {
		const p = Math.min(1, (tq - s.at) / POCKET);
		const rise = Math.min(1, p / 0.7);
		return {
			x: snap(16 + s.seed * 280 + Math.sin(p * 7 + s.seed * 20) * 12),
			y: snap(96 - rise * 80),
			popped: p >= 0.7
		};
	}
	const shards = [
		[-16, -8],
		[16, -8],
		[-8, 8],
		[8, 8],
		[0, -16]
	];
</script>

{#if place === 'overlay'}
	<div class="pointer-events-none absolute inset-0 z-10" style:filter="url(#r-px6)">
		{#each feed.sprites as s (s.id)}
			{@const l = lane(s)}
			<span
				class="absolute leading-none"
				style:left="{l.x}px"
				style:top="{l.y}px"
				style:font-size="{l.size}px"
				style:opacity={l.o}
			>
				{s.emoji}
			</span>
		{/each}
	</div>
{:else if place === 'bar'}
	<div class="relative h-24 w-[360px] shrink-0 self-end overflow-hidden" style:filter="url(#r-px4)">
		{#each feed.sprites.filter((s) => clock - s.at < POCKET) as s (s.id)}
			{@const k = pocket(s)}
			{#if !k.popped}
				<span class="absolute text-[40px] leading-none" style:left="{k.x}px" style:top="{k.y}px">
					{s.emoji}
				</span>
			{:else}
				{#each shards as [dx, dy], i (i)}
					<span
						class="absolute h-2 w-2 {i % 2 ? 'bg-bubblegum-400' : 'bg-squid-400'}"
						style:left="{k.x + 16 + dx * 1.5}px"
						style:top="{8 + Math.max(0, dy)}px"
					></span>
				{/each}
			{/if}
		{/each}
	</div>
{/if}
