<!-- PROTOTYPE (#292) variant B, "Remote": no scrolling, a controller for the thumb. A slim
     now-playing strip, a big emoji pad, Vote pinned at the bottom. previous Entries in a sheet. -->
<script lang="ts">
	import { ChevronUpIcon, XIcon } from '@lucide/svelte';
	import { fade, fly } from 'svelte/transition';
	import { PRESETS, sim } from '../sim.svelte';
	import AuthNotice from './AuthNotice.svelte';
	import ConnPill from './ConnPill.svelte';
	import EarlierRow from './EarlierRow.svelte';
	import Holding from './Holding.svelte';
	import MoreButton from './MoreButton.svelte';
	import ReactButton from './ReactButton.svelte';
	import Thumb from './Thumb.svelte';
	import VoteToggle from './VoteToggle.svelte';

	let sheet = $state(false);
</script>

<div class="flex h-[calc(100dvh-10rem)] min-h-[560px] flex-col">
	{#if sim.entry}
		{#key sim.entry.id}
			<div class="gap-sm flex items-center" in:fade={{ duration: 200 }}>
				<Thumb entry={sim.entry} class="size-16 shrink-0 rounded-xs" />
				<div class="min-w-0 grow">
					<p class="text-secondary text-xs font-bold tracking-widest uppercase">
						{sim.entry.category}, {sim.index.entry} of {sim.category?.entries.length}
					</p>
					<p class="truncate text-lg font-bold">{sim.entry.title}</p>
					<p class="text-shade-300 truncate text-sm">{sim.entry.author}</p>
				</div>
			</div>
			<div
				class="grid grow grid-cols-2 place-items-center gap-y-2 py-4"
				in:fade={{ duration: 200 }}
			>
				{#each PRESETS as emoji (emoji)}
					<ReactButton entryId={sim.entry.id} {emoji} size={84} />
				{/each}
				<MoreButton entryId={sim.entry.id} size={84} />
			</div>
			<div class="gap-xs flex flex-col">
				{#if sim.auth === 'checked-in' && sim.votingOpen}
					<VoteToggle entryId={sim.entry.id} class="h-16 w-full text-xl" />
				{:else}
					<AuthNotice compact={sim.auth === 'signed-out'} />
				{/if}
			</div>
		{/key}
	{:else}
		<div class="grow overflow-y-auto"><Holding /></div>
	{/if}
	<div class="flex items-center justify-between pt-3 pb-16">
		<ConnPill />
		<button
			class="text-shade-200 gap-2xs inline-flex items-center text-sm font-bold disabled:opacity-40"
			disabled={!sim.earlier.length}
			onclick={() => (sheet = true)}
		>
			<ChevronUpIcon class="size-4" /> Previous Entries ({sim.earlier.length})
		</button>
	</div>
</div>

{#if sheet}
	<button
		class="fixed inset-0 z-40 bg-black/70"
		aria-label="Close"
		onclick={() => (sheet = false)}
		transition:fade={{ duration: 150 }}
	></button>
	<div
		class="bg-muted-background p-md fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[75dvh] max-w-[28rem] overflow-y-auto rounded-t-xl"
		transition:fly={{ y: 400, duration: 250 }}
	>
		<div class="flex items-center justify-between">
			<h2 class="text-lg font-bold">Previous Entries</h2>
			<button onclick={() => (sheet = false)} aria-label="Close"><XIcon /></button>
		</div>
		<ul class="divide-shade-700 divide-y">
			{#each sim.earlier as entry (entry.id)}<EarlierRow {entry} />{/each}
		</ul>
	</div>
{/if}
