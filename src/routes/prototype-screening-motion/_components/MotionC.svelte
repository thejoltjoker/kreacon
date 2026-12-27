<!--
	PROTOTYPE (#279) variant C "Kinetic": modern motion-graphics. Two colour panels (squid over
	bubblegum) sweep across between items, letters and words spring up from masks, a giant outline
	sine scroller waves behind the Category, the Entry count ticks up, and a progress line runs along
	the bar's top edge during an Entry. Resting style is the Export still.
-->
<script lang="ts">
	import Backdrop from '../../prototype-screening-cards/_components/Backdrop.svelte';
	import IdPill from '../../prototype-screening-cards/_components/IdPill.svelte';
	import { words, type Item } from '../sequence';
	import EntryMedia from './EntryMedia.svelte';
	import WaveScroller from './WaveScroller.svelte';

	let {
		item,
		qr,
		t,
		out,
		final,
		dur
	}: { item: Item; qr: string; t: number; out: boolean; final: boolean; dur: number } = $props();
	let e = $derived(item.entry);

	const easeOut = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
	let count = $derived(final ? e.entryCount : Math.round(easeOut((t - 700) / 900) * e.entryCount));
	let progress = $derived(Number.isFinite(dur) ? Math.min(1, t / dur) : 0);
</script>

{#snippet brand(cls: string)}
	<div class="slide {cls}" style="--d:350ms">
		Kreacon <span class="text-squid-400">Beacon 2026</span>
	</div>
{/snippet}

{#snippet panels(kind: 'in' | 'out')}
	<div class="pointer-events-none absolute inset-0 z-20">
		<div class="panel {kind} bg-bubblegum-500" style="--d:{kind === 'in' ? 90 : 0}ms"></div>
		<div class="panel {kind} bg-squid-600" style="--d:{kind === 'in' ? 0 : 90}ms"></div>
	</div>
{/snippet}

<div class="absolute inset-0 overflow-hidden bg-black">
	{#if item.kind === 'category'}
		<div class="bg-shade-950 absolute inset-0">
			<WaveScroller
				text={e.category}
				class="absolute top-[110px] left-0 text-[22rem] leading-none font-bold"
			/>
			{@render brand('absolute top-16 left-24 text-2xl font-bold')}
			<div class="absolute right-24 bottom-24 left-24">
				<h1 class="line-clamp-2 text-[9rem] leading-[0.95] font-bold">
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
				<h1 class="line-clamp-3 text-[6rem] leading-none font-bold">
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
				<span class="truncate font-bold">{e.title}</span>
				<span class="text-shade-300 shrink-0">by</span>
				<span class="max-w-[20%] truncate">{e.author}</span>
			</div>
			<div class="text-shade-200 slide flex shrink-0 gap-6 text-xl" style="--d:900ms">
				<span>{e.category}</span>
				<span>{e.entryIndex} / {e.entryCount}</span>
			</div>
		</div>
	{/if}

	{#if !final}
		{@render panels('in')}
		{#if out}{@render panels('out')}{/if}
	{/if}
</div>

<style>
	div {
		--expo: cubic-bezier(0.16, 1, 0.3, 1);
		--back: cubic-bezier(0.34, 1.56, 0.64, 1);
		--swipe: cubic-bezier(0.76, 0, 0.24, 1);
	}
	.panel {
		position: absolute;
		inset: 0;
	}
	.panel.in {
		animation: panel-in 380ms var(--swipe) var(--d) both;
	}
	.panel.out {
		animation: panel-out 380ms var(--swipe) var(--d) both;
	}
	.panel {
		transform: translateX(100%);
	}
	@keyframes panel-in {
		from {
			transform: translateX(0);
		}
	}
	@keyframes panel-out {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(0);
		}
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
</style>
