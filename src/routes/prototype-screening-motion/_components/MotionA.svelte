<!--
	PROTOTYPE (#279) variant A "Clean dip": modern, quiet motion. 12-frame dip to black between
	items (240 ms out, 240 ms in), masked text rises, a slow push-in on the backdrop.
	Every keyframe animates *from* a hidden state, so the resting style is the Export still.
-->
<script lang="ts">
	import Backdrop from '../../prototype-screening-cards/_components/Backdrop.svelte';
	import IdPill from '../../prototype-screening-cards/_components/IdPill.svelte';
	import { words, type Item } from '../sequence';
	import EntryMedia from './EntryMedia.svelte';

	let {
		item,
		qr,
		out,
		dur
	}: { item: Item; qr: string; t: number; out: boolean; final: boolean; dur: number } = $props();
	let e = $derived(item.entry);
</script>

{#snippet brand(cls: string)}
	<div class="fade {cls}" style="--d:150ms">
		Kreacon <span class="text-squid-400">Beacon 2026</span>
	</div>
{/snippet}

<div class="root absolute inset-0" class:out>
	{#if item.kind === 'category'}
		<div class="bg-shade-950 absolute inset-0">
			{@render brand('absolute top-16 left-24 text-2xl font-bold')}
			<div class="absolute right-24 bottom-24 left-24">
				<h1 class="line-clamp-2 text-[9rem] leading-[0.95] font-bold">
					{#each words(e.category) as w, i (i)}<span class="mask">
							<span class="rise" style="--d:{200 + i * 110}ms">{w}</span>
						</span>{' '}{/each}
				</h1>
				<div class="text-shade-200 rise-sm mt-8 text-3xl" style="--d:650ms">
					{e.entryCount} Entries
				</div>
			</div>
		</div>
	{:else if item.kind === 'entry'}
		<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden">
			<div class="push absolute inset-0" style="--len:{dur}ms">
				<Backdrop entry={e} blur={40} opacity={0.4} />
			</div>
			<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
				<h1 class="line-clamp-3 text-[6rem] leading-none font-bold">
					{#each words(e.title) as w, i (i)}<span class="mask">
							<span class="rise" style="--d:{300 + i * 45}ms">{w}</span>
						</span>{' '}{/each}
				</h1>
				<div class="flex gap-24 text-3xl">
					<div class="rise-sm min-w-0" style="--d:700ms">
						<div class="text-shade-300 text-xl">Author</div>
						<div class="truncate font-bold">{e.author}</div>
					</div>
					<div class="rise-sm min-w-0" style="--d:800ms">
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
				<div class="fade" style="--d:600ms"><IdPill id={e.id} class="text-base" /></div>
				<div class="text-shade-200 fade text-center text-lg" style="--d:700ms">
					Scan to vote &amp; react
				</div>
			</div>
			<div class="text-shade-300 fade absolute bottom-10 left-10 text-lg" style="--d:800ms">
				{e.entryIndex} / {e.entryCount}
			</div>
		</div>
	{:else}
		<div class="media absolute inset-x-0 top-0 h-[984px] overflow-hidden">
			<EntryMedia entry={e} />
		</div>
		<div
			class="bar bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6"
		>
			<img src={qr} alt="" class="h-16 w-16 rounded bg-white p-1" />
			<IdPill id={e.id} class="shrink-0 text-sm" />
			<div class="fade flex min-w-0 flex-1 items-baseline gap-4 text-2xl" style="--d:700ms">
				<span class="truncate font-bold">{e.title}</span>
				<span class="text-shade-300 shrink-0">by</span>
				<span class="max-w-[20%] truncate">{e.author}</span>
			</div>
			<div class="text-shade-200 fade flex shrink-0 gap-6 text-xl" style="--d:800ms">
				<span>{e.category}</span>
				<span>{e.entryIndex} / {e.entryCount}</span>
			</div>
		</div>
	{/if}
</div>

<style>
	.root {
		--ease: cubic-bezier(0.16, 1, 0.3, 1);
		animation: dip-in 240ms linear both;
	}
	.root.out {
		animation: dip-out 240ms linear forwards;
	}
	@keyframes dip-in {
		from {
			opacity: 0;
		}
	}
	@keyframes dip-out {
		to {
			opacity: 0;
		}
	}
	.mask {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		padding-bottom: 0.1em;
		margin-bottom: -0.1em;
	}
	.rise {
		display: inline-block;
		animation: rise 900ms var(--ease) var(--d) both;
	}
	@keyframes rise {
		from {
			transform: translateY(105%);
		}
	}
	.rise-sm {
		animation: rise-sm 700ms var(--ease) var(--d) both;
	}
	@keyframes rise-sm {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}
	.fade {
		animation: fade 600ms ease-out var(--d) both;
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	.push {
		animation: push var(--len) linear both;
	}
	@keyframes push {
		from {
			transform: scale(1.08);
		}
	}
	.rail {
		animation: rail 800ms var(--ease) 100ms both;
	}
	@keyframes rail {
		from {
			transform: translateX(-100%);
		}
	}
	.qr {
		animation: qr 700ms var(--ease) 400ms both;
	}
	@keyframes qr {
		from {
			opacity: 0;
			transform: scale(0.92);
		}
	}
	.media {
		animation: media 900ms var(--ease) both;
	}
	@keyframes media {
		from {
			opacity: 0;
			transform: scale(1.02);
		}
	}
	.bar {
		animation: bar 700ms var(--ease) 400ms both;
	}
	@keyframes bar {
		from {
			transform: translateY(100%);
		}
	}
</style>
