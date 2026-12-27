<!--
	PROTOTYPE (#279 "How do the Screening cards and transitions move?"), throwaway.
	Three motion variants of the variant D cards (#272) playing a short Screening run,
	switchable via ?variant=A|B|C|D. One item clock drives everything, so pause, speed and
	the "Final frame" toggle (the still the Export carries) apply to every animation.
-->
<script lang="ts">
	import { page } from '$app/state';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { createPublicUrl } from '#lib/utils';
	import QRCode from 'qrcode';
	import { player } from '../prototype-screening-audio/audio.svelte';
	import MotionA from './_components/MotionA.svelte';
	import MotionB from './_components/MotionB.svelte';
	import MotionC from './_components/MotionC.svelte';
	import MotionD from './_components/MotionD.svelte';
	import { duration, sequence, type Timing } from './sequence';

	const W = 1920;
	const H = 1080;
	const variants = { A: MotionA, B: MotionB, C: MotionC, D: MotionD };
	const names = { A: 'Clean dip', B: 'Demoscene', C: 'Kinetic', D: 'Kinetic 8-bit glitch' };
	const outMs = { A: 240, B: 320, C: 470, D: 400 };
	const speeds = [0.1, 0.25, 0.5, 1];

	let variant = $derived((page.url.searchParams.get('variant') ?? 'A') as keyof typeof variants);
	let Variant = $derived(variants[variant] ?? MotionA);

	let idx = $state(0);
	let t = $state(0);
	let nonce = $state(0);
	let playing = $state(true);
	let speed = $state(1);
	let final = $state(false);
	let timing = $state<Timing>('short');

	let item = $derived(sequence[idx]);
	let dur = $derived(duration(item, timing));
	let out = $derived(!final && Number.isFinite(dur) && t > dur - (outMs[variant] ?? 300));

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
			if (run) {
				t += (now - last) * speed;
				if (t >= dur) go(idx + 1);
			}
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
		else if (e.key === 'r') go(idx);
		else if (e.key === 'f') final = !final;
		else if (e.key === 's') speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
	}

	let viewport = $state(1600);
	let width = $derived(Math.max(480, Math.min(W, viewport - 360 - 48)));
	const label = (k: string) =>
		({ category: 'Category card', entry: 'Entry card', inEntry: 'Entry' })[k];
	const secs = (ms: number) => (Number.isFinite(ms) ? (ms / 1000).toFixed(1) + ' s' : 'hold');
</script>

<svelte:window {onkeydown} />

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
				{#key `${variant}-${idx}-${nonce}`}
					<Variant {item} qr={qrs[item.entry.id] ?? ''} {t} {out} {final} {dur} />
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
			<button class="btn" onclick={() => go(idx)} title="r">Replay</button>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="w-14 text-neutral-400">Speed</span>
			{#each speeds as s (s)}
				<button class="btn" class:on={speed === s} onclick={() => (speed = s)}>{s}×</button>
			{/each}
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="w-14 text-neutral-400">Timing</span>
			<button class="btn" class:on={timing === 'short'} onclick={() => (timing = 'short')}>
				Short
			</button>
			<button class="btn" class:on={timing === '2026'} onclick={() => (timing = '2026')}>
				2026 (5 / 5 / 15 s)
			</button>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<button class="btn" class:on={final} onclick={() => (final = !final)} title="f">
				Final frame (Export still)
			</button>
			<button
				class="btn"
				class:on={player.playing}
				onclick={() => player.toggle('/audio/synth_sample.mp3')}
			>
				Music
			</button>
			{#if player.playing}
				<button class="btn" onclick={() => player.toggleMute()}>
					{player.muted ? 'Unmute' : 'Mute'}
				</button>
			{/if}
		</div>

		<div class="rounded bg-neutral-900 p-3 font-mono text-xs leading-5">
			<div>variant {variant} ({names[variant]})</div>
			<div>item {idx + 1} / {sequence.length}: {label(item.kind)}</div>
			<div>t {secs(t)} / {secs(dur)}</div>
			<div>phase {final ? 'final frame' : out ? 'out' : playing ? 'in / hold' : 'paused'}</div>
			<div>transition out {outMs[variant]} ms, speed {speed}×</div>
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
			Keys: Space play/pause, <kbd>,</kbd> <kbd>.</kbd> prev/next item, <kbd>r</kbd> replay,
			<kbd>f</kbd> final frame, <kbd>s</kbd> speed, ← → variant.
		</p>
	</aside>
</div>

<PrototypeSwitcher variants={['A', 'B', 'C', 'D']} {names} />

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
