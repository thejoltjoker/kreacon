<!--
	PROTOTYPE (#292 "What does the instant voting page look like?"), throwaway.
	Three variants of the companion the Screening QR opens on the venue network, switchable via
	?variant=A|B|C, inside the real app layout. View it in a phone-sized window (devtools device mode).
	The "Sim" panel fakes the on-air state (#291), the connection and the viewer. Nothing is saved.
-->
<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { SettingsIcon, TicketIcon } from '@lucide/svelte';
	import { fade, scale } from 'svelte/transition';
	import VariantA from './_components/VariantA.svelte';
	import VariantB from './_components/VariantB.svelte';
	import VariantC from './_components/VariantC.svelte';
	import { sim, type Auth, type Conn, type Phase } from './sim.svelte';

	const variants = { A: VariantA, B: VariantB, C: VariantC };
	const names = { A: 'Stage', B: 'Remote', C: 'Programme' };
	let variant = $derived((page.url.searchParams.get('variant') ?? 'A') as keyof typeof variants);
	let Variant = $derived(variants[variant] ?? VariantA);

	let open = $state(false);
	const phases: Phase[] = ['pre-show', 'category', 'entry', 'outro', 'off'];
	const conns: Conn[] = ['live', 'polling', 'offline'];
	const auths: [Auth, string][] = [
		['signed-out', 'Signed out'],
		['unverified', 'Email not verified'],
		['no-ticket', 'No Ticket, off network'],
		['checked-in', 'Has Ticket (any network)']
	];
	const chip = (on: boolean) =>
		`rounded-full px-2 py-1 text-xs font-mono ${on ? 'bg-yellow-300 text-black' : 'bg-shade-700 text-white'}`;
</script>

<main class="px-sm w-full max-w-[28rem]">
	<Variant />
</main>

{#if sim.checkInDialog}
	<div
		class="p-md fixed inset-0 z-50 grid place-items-center bg-black/80"
		transition:fade={{ duration: 150 }}
	>
		<div
			class="bg-muted-background p-xl gap-md flex max-w-[24rem] flex-col items-center rounded-lg text-center"
			transition:scale={{ start: 0.95, duration: 150 }}
		>
			<TicketIcon class="text-tertiary size-10" />
			<h2 class="text-xl font-bold">You're checked in</h2>
			<p class="text-shade-300">
				You're on the Beacon 2026 network, so you got a Ticket. You can vote now.
			</p>
			<Button onclick={() => (sim.checkInDialog = false)} class="w-full">Start voting</Button>
		</div>
	</div>
{/if}

<!-- Sim panel: not part of the design. -->
<div class="fixed right-2 bottom-20 z-[9998] flex flex-col-reverse items-end font-mono text-xs">
	<button
		class="rounded-full bg-yellow-300 p-2 text-black shadow-xl"
		onclick={() => (open = !open)}
		aria-label="Simulator"
	>
		<SettingsIcon class="size-5" />
	</button>
	{#if open}
		<div
			class="gap-xs mb-2 flex w-64 flex-col rounded-md bg-black/90 p-3 text-white shadow-2xl ring-1 ring-yellow-300"
		>
			<p class="text-yellow-300">
				On air: {sim.phase}{sim.entry ? ` (${sim.entry.title.slice(0, 18)})` : ''}
			</p>
			<div class="flex gap-1">
				<button class={chip(false)} onclick={() => sim.go(sim.step - 1)}>◀ prev</button>
				<button class={chip(false)} onclick={() => sim.go(sim.step + 1)}>next ▶</button>
				<button class={chip(sim.autorun)} onclick={() => (sim.autorun = !sim.autorun)}>
					auto 5s
				</button>
			</div>
			<div class="flex flex-wrap gap-1">
				{#each phases as p (p)}<button class={chip(sim.phase === p)} onclick={() => sim.jump(p)}>
						{p}
					</button>{/each}
			</div>
			<p class="text-yellow-300">Connection</p>
			<div class="flex flex-wrap gap-1">
				{#each conns as c (c)}<button class={chip(sim.conn === c)} onclick={() => sim.setConn(c)}>
						{c}
					</button>{/each}
			</div>
			<p class="text-yellow-300">Viewer</p>
			<div class="flex flex-wrap gap-1">
				{#each auths as [a, label] (a)}<button
						class={chip(sim.auth === a)}
						onclick={() => (sim.auth = a)}
					>
						{label}
					</button>{/each}
			</div>
			<div class="flex flex-wrap gap-1">
				<button class={chip(sim.votingOpen)} onclick={() => (sim.votingOpen = !sim.votingOpen)}>
					voting open
				</button>
			</div>
			<p class="text-yellow-300">Reaction cooldown</p>
			<div class="flex gap-1">
				{#each [200, 350, 600, 1000] as ms (ms)}<button
						class={chip(sim.cooldown === ms)}
						onclick={() => (sim.cooldown = ms)}
					>
						{ms}ms
					</button>{/each}
			</div>
			<p class="text-shade-300">Reactions sent: {sim.sent}. Votes: {sim.votedCount}</p>
		</div>
	{/if}
</div>

<PrototypeSwitcher variants={Object.keys(variants)} {names} />

<style>
	/* Apple Color Emoji first: under iPhone emulation, Google Fonts' Noto Color Emoji paints nothing. */
	:global(body) {
		font-family: 'Figtree Variable', Figtree, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
	}
	:global(.font-emoji) {
		font-family: 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
	}
</style>
