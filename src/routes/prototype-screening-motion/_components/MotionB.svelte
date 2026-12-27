<!--
	PROTOTYPE (#279) variant B "Demoscene": copper-bar wipes between cards, text that decrypts,
	a QR that resolves block by block, choppy stepped slides, a CRT power-on/off around each Entry,
	scanlines over the cards. Resting style is the Export still (bars and glitches gone).
-->
<script lang="ts">
	import Backdrop from '../../prototype-screening-cards/_components/Backdrop.svelte';
	import IdPill from '../../prototype-screening-cards/_components/IdPill.svelte';
	import { hash, type Item } from '../sequence';
	import EntryMedia from './EntryMedia.svelte';
	import Scramble from './Scramble.svelte';

	let {
		item,
		qr,
		t,
		out,
		final
	}: { item: Item; qr: string; t: number; out: boolean; final: boolean; dur: number } = $props();
	let e = $derived(item.entry);

	const BARS = 16;
	const COPPER = ['squid', 'bubblegum', 'squid', 'bubblegum', 'squid'];
	const CELLS = 12;
</script>

{#snippet brand(cls: string, start: number)}
	<div class={cls}>
		<Scramble text="Kreacon" {t} {start} dur={400} {final} />
		<span class="text-squid-400">
			<Scramble text="Beacon 2026" {t} start={start + 200} dur={500} {final} />
		</span>
	</div>
{/snippet}

{#snippet bars(kind: 'in' | 'out')}
	<div class="pointer-events-none absolute inset-0 z-20 flex flex-col">
		{#each Array(BARS) as _, i (i)}
			<div
				class="copper flex-1 {kind}"
				style:--d="{(kind === 'in' ? BARS - i : i) * 12}ms"
				style:--c="var(--color-{i % 2 ? 'bubblegum' : 'squid'}-{i % 3 ? 500 : 700})"
				style:transform-origin={i % 2 ? 'right' : 'left'}
			></div>
		{/each}
	</div>
{/snippet}

<div class="absolute inset-0 overflow-hidden bg-black">
	{#if item.kind === 'category'}
		<div class="bg-shade-950 absolute inset-0">
			{#each COPPER as c, i (i)}
				<div
					class="raster absolute inset-x-0 h-14 mix-blend-screen"
					style:top="{560 + i * 40}px"
					style:--d="{-i * 300}ms"
					style:--c="var(--color-{c}-600)"
				></div>
			{/each}
			{@render brand('absolute top-16 left-24 text-2xl font-bold', 0)}
			<div class="absolute right-24 bottom-24 left-24">
				<h1 class="glitch line-clamp-2 text-[9rem] leading-[0.95] font-bold">
					<Scramble text={e.category} {t} start={250} dur={800} {final} />
				</h1>
				<div class="text-shade-200 mt-8 text-3xl">
					<Scramble text="{e.entryCount} Entries" {t} start={1000} dur={400} {final} />
				</div>
			</div>
		</div>
		<div class="scan"></div>
	{:else if item.kind === 'entry'}
		<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden">
			<Backdrop entry={e} blur={40} opacity={0.4} />
			<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
				<h1 class="glitch line-clamp-3 text-[6rem] leading-none font-bold">
					<Scramble text={e.title} {t} start={350} dur={900} {final} />
				</h1>
				<div class="flex gap-24 text-3xl">
					<div class="min-w-0">
						<div class="text-shade-300 text-xl">Author</div>
						<div class="truncate font-bold">
							<Scramble text={e.author} {t} start={800} dur={500} {final} />
						</div>
					</div>
					<div class="min-w-0">
						<div class="text-shade-300 text-xl">Category</div>
						<div class="truncate font-bold">
							<Scramble text={e.category} {t} start={950} dur={500} {final} />
						</div>
					</div>
				</div>
			</div>
		</div>
		<div
			class="rail bg-shade-950 absolute inset-y-0 left-0 w-[400px] border-r border-white/10 p-10"
		>
			{@render brand('text-xl font-bold', 300)}
			<div
				class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 px-10"
			>
				<div class="relative h-[300px] w-[300px]">
					<img src={qr} alt="" class="h-full w-full rounded bg-white p-2" />
					<div class="absolute inset-0 grid" style:grid-template-columns="repeat({CELLS}, 1fr)">
						{#each Array(CELLS * CELLS) as _, i (i)}
							<div class="cell bg-shade-950" style:--d="{350 + hash(i) * 700}ms"></div>
						{/each}
					</div>
				</div>
				<IdPill id={e.id} class="text-base" />
				<div class="text-shade-200 text-center text-lg">
					<Scramble text="Scan to vote & react" {t} start={1100} dur={500} {final} />
				</div>
			</div>
			<div class="text-shade-300 absolute bottom-10 left-10 text-lg">
				{e.entryIndex} / {e.entryCount}
			</div>
		</div>
		<div class="scan"></div>
	{:else}
		<div class="crt absolute inset-0" class:off={out}>
			<div class="absolute inset-x-0 top-0 h-[984px] overflow-hidden"><EntryMedia entry={e} /></div>
			<div
				class="bar bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6"
			>
				<img src={qr} alt="" class="h-16 w-16 rounded bg-white p-1" />
				<IdPill id={e.id} class="shrink-0 text-sm" />
				<div class="flex min-w-0 flex-1 items-baseline gap-4 text-2xl">
					<span class="truncate font-bold">
						<Scramble text={e.title} {t} start={900} dur={500} {final} />
					</span>
					<span class="text-shade-300 shrink-0">by</span>
					<span class="max-w-[20%] truncate">
						<Scramble text={e.author} {t} start={1100} dur={300} {final} />
					</span>
				</div>
				<div class="text-shade-200 flex shrink-0 gap-6 text-xl">
					<span>{e.category}</span>
					<span>{e.entryIndex} / {e.entryCount}</span>
				</div>
			</div>
		</div>
	{/if}

	{#if !final && item.kind !== 'inEntry'}
		{@render bars('in')}
		{#if out}{@render bars('out')}{/if}
	{/if}
</div>

<style>
	.copper {
		background: linear-gradient(180deg, #000 0%, var(--c) 45%, #fff8 50%, var(--c) 55%, #000 100%);
	}
	.copper.in {
		animation: bar-in 260ms steps(6, end) var(--d) both;
	}
	.copper.out {
		animation: bar-out 260ms steps(6, end) var(--d) both;
	}
	@keyframes bar-in {
		to {
			transform: scaleX(0);
		}
	}
	@keyframes bar-out {
		from {
			transform: scaleX(0);
		}
	}
	.raster {
		opacity: 0.35;
		background: linear-gradient(
			180deg,
			transparent,
			var(--c) 40%,
			#fff6 50%,
			var(--c) 60%,
			transparent
		);
		animation: raster 2.4s ease-in-out var(--d) infinite alternate;
	}
	@keyframes raster {
		from {
			transform: translateY(-120px);
		}
		to {
			transform: translateY(120px);
		}
	}
	.scan {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: repeating-linear-gradient(transparent 0 2px, rgb(0 0 0 / 0.22) 2px 4px);
	}
	.glitch {
		animation: glitch 500ms steps(5, end) 1100ms both;
	}
	@keyframes glitch {
		0% {
			text-shadow:
				6px 0 var(--color-bubblegum-500),
				-6px 0 var(--color-squid-400);
			transform: translateX(4px);
		}
		50% {
			text-shadow:
				-4px 0 var(--color-bubblegum-500),
				4px 0 var(--color-squid-400);
			transform: translateX(-3px);
		}
	}
	.rail {
		animation: rail 500ms steps(5, end) 50ms both;
	}
	@keyframes rail {
		from {
			transform: translateX(-100%);
		}
	}
	.cell {
		animation: cell 1ms linear var(--d) both;
	}
	@keyframes cell {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	.cell {
		opacity: 0;
	}
	.crt {
		animation: crt-on 650ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.crt.off {
		animation: crt-off 320ms ease-in forwards;
	}
	@keyframes crt-on {
		0% {
			transform: scale(0, 0.004);
			filter: brightness(6);
		}
		35% {
			transform: scale(1, 0.004);
			filter: brightness(4);
		}
		100% {
			transform: scale(1, 1);
			filter: brightness(1);
		}
	}
	@keyframes crt-off {
		60% {
			transform: scale(1, 0.004);
			filter: brightness(5);
		}
		100% {
			transform: scale(0, 0.004);
			filter: brightness(6);
		}
	}
	.bar {
		animation: bar 400ms steps(4, end) 650ms both;
	}
	@keyframes bar {
		from {
			transform: translateY(100%);
		}
	}
</style>
