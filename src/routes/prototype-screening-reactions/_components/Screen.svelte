<!--
	PROTOTYPE (#293): a copy of #279's MotionD with two slots for Reactions (entry card, bottom bar)
	and an overlay layer above the cut. Original header follows.
	PROTOTYPE (#279) variant D "Kinetic 8-bit glitch": variant C plus old 2D / 8-bit glitching.
	Cuts are a tile wipe in Bayer-dither order on a 120px grid, the frame drops to big pixels and a
	4-level palette as it lands (real pixelation via SVG filters), corrupted checker tiles flash on
	a 40px grid, and titles glitch with hard pixel offsets, palette swaps and chunky pixels, then
	twitch every few seconds. The QR and the Entry itself never glitch. Resting style is the Export still.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Backdrop from '../../prototype-screening-cards/_components/Backdrop.svelte';
	import IdPill from '../../prototype-screening-cards/_components/IdPill.svelte';
	import { hash, words, type Item } from '../../prototype-screening-motion/sequence';
	import EntryMedia from '../../prototype-screening-motion/_components/EntryMedia.svelte';
	import WaveScroller from '../../prototype-screening-motion/_components/WaveScroller.svelte';

	let {
		item,
		qr,
		t,
		out,
		final,
		dur,
		card,
		bar,
		overlay
	}: {
		item: Item;
		qr: string;
		t: number;
		out: boolean;
		final: boolean;
		dur: number;
		card?: Snippet;
		bar?: Snippet;
		overlay?: Snippet;
	} = $props();
	let e = $derived(item.entry);

	const easeOut = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
	let count = $derived(final ? e.entryCount : Math.round(easeOut((t - 700) / 900) * e.entryCount));
	const COLS = 16;
	const ROWS = 9;
	const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
	const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
		const c = i % COLS;
		const r = Math.floor(i / COLS);
		const dither = BAYER[(r % 4) * 4 + (c % 4)] / 16;
		return { d: Math.round(((c / COLS) * 0.55 + dither * 0.45) * 360), pink: dither < 0.25 };
	});
	const PAIRS = [
		['squid-600', 'bubblegum-500'],
		['shade-950', 'squid-400'],
		['bubblegum-700', 'shade-50']
	];
	const blocks = Array.from({ length: 9 }, (_, i) => ({
		x: Math.floor(hash(i * 11) * 44) * 40,
		y: Math.floor(hash(i * 23) * 25) * 40,
		w: (1 + Math.floor(hash(i * 31) * 5)) * 40,
		h: (1 + Math.floor(hash(i * 47) * 2)) * 40,
		d: Math.floor(hash(i * 59) * 6) * 40,
		pair: PAIRS[i % PAIRS.length]
	}));
	const PIXELS = [8, 20, 40];
	let progress = $derived(Number.isFinite(dur) ? Math.min(1, t / dur) : 0);
</script>

{#snippet brand(cls: string)}
	<div class="slide {cls}" style="--d:350ms">
		Kreacon <span class="text-squid-400">Beacon 2026</span>
	</div>
{/snippet}

{#snippet panels(kind: 'in' | 'out')}
	<div
		class="pointer-events-none absolute inset-0 z-20 grid"
		style:grid-template-columns="repeat({COLS}, 1fr)"
	>
		{#each tiles as tile, i (i)}
			<div
				class="tile {kind} {tile.pink ? 'bg-bubblegum-500' : 'bg-squid-600'}"
				style:--d="{tile.d}ms"
			></div>
		{/each}
	</div>
{/snippet}

{#snippet noise(kind: 'in' | 'out')}
	<div class="pointer-events-none absolute inset-0 z-30">
		{#each blocks as bl, i (i)}
			<div
				class="corrupt {kind} absolute"
				style:left="{bl.x}px"
				style:top="{bl.y}px"
				style:width="{bl.w}px"
				style:height="{bl.h}px"
				style:--a="var(--color-{bl.pair[0]})"
				style:--b="var(--color-{bl.pair[1]})"
				style:--d="{bl.d + (kind === 'in' ? 280 : 0)}ms"
			></div>
		{/each}
	</div>
{/snippet}

<svg class="absolute h-0 w-0" aria-hidden="true">
	<defs>
		{#each PIXELS as n (n)}
			<filter
				id="d-px{n}"
				x="0"
				y="0"
				width="100%"
				height="100%"
				color-interpolation-filters="sRGB"
			>
				<feFlood x={n / 2 - 2} y={n / 2 - 2} width="4" height="4" />
				<feComposite width={n} height={n} />
				<feTile result="grid" />
				<feComposite in="SourceGraphic" in2="grid" operator="in" />
				<feMorphology operator="dilate" radius={n / 2 - 2} />
			</filter>
		{/each}
		<filter id="d-post" color-interpolation-filters="sRGB">
			<feComponentTransfer>
				<feFuncR type="discrete" tableValues="0 0.33 0.66 1" />
				<feFuncG type="discrete" tableValues="0 0.33 0.66 1" />
				<feFuncB type="discrete" tableValues="0 0.33 0.66 1" />
			</feComponentTransfer>
		</filter>
	</defs>
</svg>

<div class="absolute inset-0 overflow-hidden bg-black">
	<div class="cut relative h-full w-full" class:out>
		{#if item.kind === 'category'}
			<div class="bg-shade-950 absolute inset-0">
				<WaveScroller
					text={e.category}
					class="absolute top-[110px] left-0 text-[22rem] leading-none font-bold"
				/>
				{@render brand('absolute top-16 left-24 text-2xl font-bold')}
				<div class="absolute right-24 bottom-24 left-24">
					<h1 class="glitch line-clamp-2 text-[9rem] leading-[0.95] font-bold">
						{#each words(e.category) as w, wi (wi)}<span class="mask">
								{#each Array.from(w) as ch, ci (ci)}<span
										class="pop"
										style="--d:{250 + (wi * 8 + ci) * 28}ms"
									>
										{ch}
									</span>{/each}
							</span>{' '}{/each}
					</h1>
					<div class="text-shade-200 slide mt-8 text-3xl tabular-nums" style="--d:700ms">
						{count} Entries
					</div>
				</div>
			</div>
		{:else if item.kind === 'entry'}
			<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden">
				<div class="drift absolute inset-0" style="--len:{dur}ms">
					<Backdrop entry={e} blur={40} opacity={0.4} />
				</div>
				<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
					<h1 class="glitch line-clamp-3 text-[6rem] leading-none font-bold">
						{#each words(e.title) as w, i (i)}<span class="mask">
								<span class="pop" style="--d:{450 + i * 55}ms">{w}</span>
							</span>{' '}{/each}
					</h1>
					<div class="flex gap-24 text-3xl">
						<div class="slide min-w-0" style="--d:800ms">
							<div class="text-shade-300 text-xl">Author</div>
							<div class="truncate font-bold">{e.author}</div>
						</div>
						<div class="slide min-w-0" style="--d:900ms">
							<div class="text-shade-300 text-xl">Category</div>
							<div class="truncate font-bold">{e.category}</div>
						</div>
					</div>
					{@render card?.()}
				</div>
			</div>
			<div
				class="rail bg-shade-950 absolute inset-y-0 left-0 w-[400px] border-r border-white/10 p-10"
			>
				{@render brand('text-xl font-bold')}
				<div
					class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 px-10"
				>
					<img src={qr} alt="" class="qr h-[300px] w-[300px] rounded bg-white p-2" />
					<div class="slide" style="--d:700ms"><IdPill id={e.id} class="text-base" /></div>
					<div class="text-shade-200 slide text-center text-lg" style="--d:780ms">
						Scan to vote &amp; react
					</div>
				</div>
				<div class="text-shade-300 slide absolute bottom-10 left-10 text-lg" style="--d:850ms">
					{e.entryIndex} / {e.entryCount}
				</div>
			</div>
		{:else}
			<div class="reveal absolute inset-x-0 top-0 h-[984px] overflow-hidden">
				<EntryMedia entry={e} />
			</div>
			<div
				class="bar bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6"
			>
				{#if !final}
					<div
						class="bg-squid-400 absolute -top-px left-0 h-[3px]"
						style:width="{progress * 100}%"
					></div>
				{/if}
				<img src={qr} alt="" class="qr-sm h-16 w-16 rounded bg-white p-1" />
				<div class="slide" style="--d:750ms"><IdPill id={e.id} class="shrink-0 text-sm" /></div>
				<div class="slide flex min-w-0 flex-1 items-baseline gap-4 text-2xl" style="--d:820ms">
					<span class="glitch truncate font-bold">{e.title}</span>
					<span class="text-shade-300 shrink-0">by</span>
					<span class="max-w-[20%] truncate">{e.author}</span>
				</div>
				{@render bar?.()}
				<div class="text-shade-200 slide flex shrink-0 gap-6 text-xl" style="--d:900ms">
					<span>{e.category}</span>
					<span>{e.entryIndex} / {e.entryCount}</span>
				</div>
			</div>
		{/if}
	</div>

	{@render overlay?.()}

	{#if !final}
		{@render panels('in')}
		{@render noise('in')}
		{#if out}{@render panels('out')}{@render noise('out')}{/if}
	{/if}
</div>

<style>
	div {
		--expo: cubic-bezier(0.16, 1, 0.3, 1);
		--back: cubic-bezier(0.34, 1.56, 0.64, 1);
		--swipe: cubic-bezier(0.76, 0, 0.24, 1);
	}
	.mask {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		padding-bottom: 0.1em;
		margin-bottom: -0.1em;
	}
	.pop {
		display: inline-block;
		animation: pop 700ms var(--back) var(--d) both;
	}
	@keyframes pop {
		from {
			transform: translateY(110%);
		}
	}
	.slide {
		animation: slide 600ms var(--expo) var(--d) both;
	}
	@keyframes slide {
		from {
			opacity: 0;
			transform: translateX(-40px);
		}
	}
	.drift {
		animation: drift var(--len) linear both;
	}
	@keyframes drift {
		from {
			transform: translateX(-4%) scale(1.08);
		}
	}
	.rail {
		animation: rail 700ms var(--expo) 250ms both;
	}
	@keyframes rail {
		from {
			transform: translateY(-100%);
		}
	}
	.qr {
		animation: qr 700ms var(--back) 450ms both;
	}
	@keyframes qr {
		from {
			transform: scale(0.4);
			opacity: 0;
		}
	}
	.reveal {
		animation: reveal 800ms var(--expo) 250ms both;
	}
	@keyframes reveal {
		from {
			clip-path: inset(0 100% 0 0);
		}
	}
	.bar {
		animation: bar 700ms var(--back) 500ms both;
	}
	@keyframes bar {
		from {
			transform: translateY(100%);
		}
	}
	.qr-sm {
		animation: qr 600ms var(--back) 700ms both;
	}
	.tile {
		opacity: 0;
	}
	.tile.in {
		animation: tile-in 1ms steps(1, end) var(--d) both;
	}
	.tile.out {
		animation: tile-out 1ms steps(1, end) var(--d) both;
	}
	@keyframes tile-in {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes tile-out {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.corrupt {
		opacity: 0;
		background: repeating-conic-gradient(var(--a) 0 25%, var(--b) 0 50%) 0 0 / 16px 16px;
	}
	.corrupt.in,
	.corrupt.out {
		animation: corrupt 160ms steps(1, end) var(--d) both;
	}
	@keyframes corrupt {
		0% {
			opacity: 1;
		}
		50% {
			opacity: 1;
			transform: translateX(40px);
			background-size: 8px 8px;
		}
		100% {
			opacity: 0;
		}
	}
	.cut {
		animation: cut-in 360ms steps(1, end) 220ms both;
	}
	.cut.out {
		animation: cut-out 300ms steps(1, end) both;
	}
	@keyframes cut-in {
		0% {
			filter: url(#d-px40) url(#d-post);
		}
		33% {
			filter: url(#d-px20) url(#d-post);
		}
		66% {
			filter: url(#d-px8) url(#d-post);
		}
		100% {
			filter: none;
		}
	}
	@keyframes cut-out {
		0% {
			filter: url(#d-px8) url(#d-post);
		}
		33% {
			filter: url(#d-px20) url(#d-post);
		}
		66%,
		100% {
			filter: url(#d-px40) url(#d-post);
		}
	}
	.glitch {
		animation: glitch 3.2s steps(1, end) 1.3s infinite;
	}
	@keyframes glitch {
		0% {
			transform: translateX(16px);
			color: var(--color-bubblegum-400);
			text-shadow: -8px 0 0 var(--color-squid-600);
			filter: url(#d-px8);
		}
		3% {
			transform: translateX(-8px);
			color: var(--color-squid-300);
			text-shadow: 8px 8px 0 var(--color-bubblegum-700);
			filter: none;
		}
		6% {
			transform: translateX(8px);
			color: white;
			text-shadow: 0 8px 0 var(--color-squid-700);
			filter: url(#d-px8);
		}
		8%,
		100% {
			transform: none;
			color: inherit;
			text-shadow: none;
			filter: none;
		}
	}
</style>
