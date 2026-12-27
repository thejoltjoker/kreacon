<!--
	PROTOTYPE (#293 "How do live Reactions show on the big screen?"), throwaway.
	Three ways to show companion Reactions over the variant D Screening (#272, #279), switchable via
	?variant=A|B|C, with a fake Reaction feed (rate, a burst of 300, one Reaction per User per Entry).
	Reactions never cover the QR or the Entry's media; the Export carries none of it.
-->
<script lang="ts">
	import { page } from '$app/state';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { createPublicUrl } from '#lib/utils';
	import QRCode from 'qrcode';
	import { duration, sequence, type Timing } from '../prototype-screening-motion/sequence';
	import ReactA from './_components/ReactA.svelte';
	import ReactB from './_components/ReactB.svelte';
	import ReactC from './_components/ReactC.svelte';
	import Screen from './_components/Screen.svelte';
	import { feed } from './reactions.svelte';

	const W = 1920;
	const H = 1080;
	const variants = { A: ReactA, B: ReactB, C: ReactC };
	const names = { A: 'Tally', B: 'Rise', C: 'Meter' };
	const speeds = [0.25, 0.5, 1];

	let variant = $derived((page.url.searchParams.get('variant') ?? 'A') as keyof typeof variants);
	let React = $derived(variants[variant] ?? ReactA);

	let idx = $state(1);
	let t = $state(0);
	let clock = $state(0);
	let nonce = $state(0);
	let playing = $state(true);
	let speed = $state(1);
	let final = $state(false);
	let timing = $state<Timing>('2026');
	let onCard = $state(true);
	let onEntry = $state(true);

	let item = $derived(sequence[idx]);
	let dur = $derived(duration(item, timing));
	let out = $derived(!final && Number.isFinite(dur) && t > dur - 400);
	// The companion targets the Entry on screen; a Category card has none.
	let target = $derived(item.kind === 'category' ? null : item.entry.id);
	let visible = $derived(
		!final && ((item.kind === 'entry' && onCard) || (item.kind === 'inEntry' && onEntry))
	);

	function go(i: number) {
		idx = (i + sequence.length) % sequence.length;
		t = 0;
		nonce++;
	}

	let qrs = $state<Record<string, string>>({});
	$effect(() => {
		for (const { entry } of sequence) {
			QRCode.toDataURL(createPublicUrl(`/entries/${entry.id}`), { width: 400, margin: 1 }).then(
				(url) => (qrs[entry.id] = url)
			);
		}
	});

	let stage = $state<HTMLDivElement>();
	$effect(() => {
		let last = performance.now();
		let raf = requestAnimationFrame(function tick(now) {
			const run = playing && !final;
			const real = Math.min(100, now - last);
			const dt = real * speed;
			feed.focus(target, clock);
			if (run) {
				t += dt;
				clock += dt;
				if (t >= dur) go(idx + 1);
			}
			feed.tick(real, clock, run, visible);
			last = now;
			for (const a of stage?.getAnimations({ subtree: true }) ?? []) {
				if (a.playbackRate !== speed) a.updatePlaybackRate(speed);
				if (!run && a.playState === 'running') a.pause();
				else if (run && a.playState === 'paused') a.play();
			}
			for (const v of stage?.querySelectorAll('video') ?? []) {
				v.playbackRate = speed;
				if (!run && !v.paused) v.pause();
				else if (run && v.paused) v.play().catch(() => {});
			}
			raf = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(raf);
	});

	function onkeydown(e: KeyboardEvent) {
		if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
		if (e.key === ' ') (e.preventDefault(), (playing = !playing));
		else if (e.key === '.') go(idx + 1);
		else if (e.key === ',') go(idx - 1);
		else if (e.key === 'b') feed.burst();
		else if (e.key === 'f') final = !final;
	}

	let viewport = $state(1600);
	let width = $derived(Math.max(480, Math.min(W, viewport - 360 - 48)));
	const label = (k: string) =>
		({ category: 'Category card', entry: 'Entry card', inEntry: 'Entry' })[k];
	const secs = (ms: number) => (Number.isFinite(ms) ? (ms / 1000).toFixed(1) + ' s' : 'hold');
</script>

<svelte:window {onkeydown} />

<svg class="absolute h-0 w-0" aria-hidden="true">
	<defs>
		{#each [4, 6] as n (n)}
			<filter
				id="r-px{n}"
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
				<feMorphology operator="dilate" radius={Math.max(0, n / 2 - 2)} />
			</filter>
		{/each}
	</defs>
</svg>

{#snippet spot(s: 'card' | 'bar' | 'overlay')}
	{#if visible}<React place={s} {clock} />{/if}
{/snippet}
{#snippet card()}{@render spot('card')}{/snippet}
{#snippet bar()}{@render spot('bar')}{/snippet}
{#snippet overlay()}{@render spot('overlay')}{/snippet}

<div
	class="fixed inset-0 z-50 flex gap-6 overflow-auto bg-neutral-800 p-6 pb-24 text-neutral-200"
	bind:clientWidth={viewport}
>
	<div class="flex shrink-0 flex-col gap-3">
		<div
			bind:this={stage}
			class="relative overflow-hidden bg-black"
			style:width="{width}px"
			style:height="{(width * H) / W}px"
		>
			<div
				class="absolute top-0 left-0 origin-top-left overflow-hidden font-[Figtree] text-white"
				class:final
				style:width="{W}px"
				style:height="{H}px"
				style:transform="scale({width / W})"
			>
				{#key `${idx}-${nonce}`}
					<Screen
						{item}
						qr={qrs[item.entry.id] ?? ''}
						{t}
						{out}
						{final}
						{dur}
						{card}
						{bar}
						{overlay}
					/>
				{/key}
			</div>
		</div>
		<div class="h-1 bg-neutral-700" style:width="{width}px">
			<div
				class="h-full bg-yellow-300"
				style:width="{Number.isFinite(dur) ? Math.min(100, (t / dur) * 100) : 100}%"
			></div>
		</div>
	</div>

	<aside class="flex w-[360px] shrink-0 flex-col gap-4 text-sm">
		<div class="flex flex-wrap gap-2">
			<button class="btn" onclick={() => go(idx - 1)} title=",">◀ Prev</button>
			<button class="btn w-20" onclick={() => (playing = !playing)} title="Space">
				{playing ? 'Pause' : 'Play'}
			</button>
			<button class="btn" onclick={() => go(idx + 1)} title=".">Next ▶</button>
			<button class="btn" class:on={final} onclick={() => (final = !final)} title="f">
				Export still
			</button>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="w-14 text-neutral-400">Speed</span>
			{#each speeds as s (s)}
				<button class="btn" class:on={speed === s} onclick={() => (speed = s)}>{s}×</button>
			{/each}
			<button class="btn" class:on={timing === 'short'} onclick={() => (timing = 'short')}>
				Short
			</button>
			<button class="btn" class:on={timing === '2026'} onclick={() => (timing = '2026')}>
				2026
			</button>
		</div>

		<fieldset class="flex flex-col gap-2 rounded bg-neutral-900 p-3">
			<legend class="px-1 text-neutral-400">Fake companion feed</legend>
			<label class="flex items-center gap-2">
				<span class="w-28">Rate {feed.rate}/s</span>
				<input type="range" min="0" max="60" bind:value={feed.rate} class="flex-1" />
			</label>
			<label class="flex items-center gap-2">
				<span class="w-28">Show ≤ {feed.maxPerSec}/s</span>
				<input type="range" min="1" max="30" bind:value={feed.maxPerSec} class="flex-1" />
			</label>
			<label class="flex items-center gap-2">
				<span class="w-28">On screen ≤ {feed.maxAlive}</span>
				<input type="range" min="4" max="80" bind:value={feed.maxAlive} class="flex-1" />
			</label>
			<button class="btn self-start" onclick={() => feed.burst()} title="b">
				Burst 300 in 1 s
			</button>
			<div class="flex gap-4">
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={onCard} /> on Entry card
				</label>
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={onEntry} /> during Entry
				</label>
			</div>
		</fieldset>

		<div class="rounded bg-neutral-900 p-3 font-mono text-xs leading-5">
			<div>variant {variant} ({names[variant]})</div>
			<div>item {idx + 1} / {sequence.length}: {label(item.kind)}, t {secs(t)} / {secs(dur)}</div>
			<div>target {target ?? 'none (Category card)'}, overlay {visible ? 'on' : 'off'}</div>
			<div>
				arrived {feed.stats.arrived}, replaced {feed.stats.replaced}, same-again {feed.stats
					.ignored}
			</div>
			<div>
				sprites shown {feed.stats.shown}, dropped {feed.stats.dropped}, alive {feed.sprites.length}
			</div>
			<div>this Entry: {feed.total()} Reactions</div>
			<div class="truncate">
				{feed
					.top(8)
					.map(([e, n]) => `${e} ${n}`)
					.join('  ')}
			</div>
		</div>

		<ol class="flex flex-col">
			{#each sequence as it, i (i)}
				<li>
					<button
						class="w-full rounded px-2 py-1 text-left hover:bg-neutral-700"
						class:bg-neutral-700={i === idx}
						class:text-yellow-300={i === idx}
						onclick={() => go(i)}
					>
						<span class="inline-block w-24 text-neutral-400">{label(it.kind)}</span>
						{it.kind === 'category' ? it.entry.category : it.entry.title}
					</button>
				</li>
			{/each}
		</ol>
		<p class="text-xs text-neutral-400">
			Keys: Space play/pause, <kbd>,</kbd> <kbd>.</kbd> prev/next item, <kbd>b</kbd> burst,
			<kbd>f</kbd> Export still, ← → variant.
		</p>
	</aside>
</div>

<PrototypeSwitcher variants={['A', 'B', 'C']} {names} />

<style>
	.btn {
		border-radius: 0.25rem;
		background: rgb(64 64 64);
		padding: 0.25rem 0.6rem;
	}
	.btn:hover {
		background: rgb(82 82 82);
	}
	.btn.on {
		background: rgb(253 224 71);
		color: black;
	}
	.final :global(*) {
		animation: none !important;
		transition: none !important;
	}
</style>
