<!-- PROTOTYPE (#292) variant A, "Stage": one scrolling page. The Entry on screen as a big card,
     Vote under it, an emoji grid, then everything shown earlier. Reads like the Entry page. -->
<script lang="ts">
	import { fly } from 'svelte/transition';
	import { PRESETS, sim } from '../sim.svelte';
	import AuthNotice from './AuthNotice.svelte';
	import ConnPill from './ConnPill.svelte';
	import EarlierRow from './EarlierRow.svelte';
	import Holding from './Holding.svelte';
	import MoreButton from './MoreButton.svelte';
	import ReactButton from './ReactButton.svelte';
	import Thumb from './Thumb.svelte';
	import VoteToggle from './VoteToggle.svelte';
</script>

<div class="gap-xl flex flex-col">
	<div class="flex items-center justify-between">
		<p class="font-bold">Screening, Beacon 2026</p>
		<ConnPill />
	</div>

	{#if sim.entry}
		{#key sim.entry.id}
			<section class="gap-md flex flex-col" in:fly={{ y: 24, duration: 300 }}>
				<p class="text-secondary text-sm font-bold tracking-widest uppercase">On screen now</p>
				<Thumb entry={sim.entry} contain class="aspect-video w-full rounded-md" />
				<div>
					<h1 class="text-2xl font-bold">{sim.entry.title}</h1>
					<p class="text-shade-300">{sim.entry.author}, {sim.entry.category}</p>
				</div>
				{#if sim.auth === 'checked-in' && sim.votingOpen}
					<VoteToggle entryId={sim.entry.id} class="w-full" />
				{:else}
					<AuthNotice />
				{/if}
				<div class="gap-sm grid grid-cols-4 justify-items-center">
					{#each PRESETS as emoji (emoji)}
						<ReactButton entryId={sim.entry.id} {emoji} size={64} />
					{/each}
					<MoreButton entryId={sim.entry.id} size={64} />
				</div>
				<p class="text-shade-400 text-center text-sm">
					Tap as often as you like. Your Reactions show on the big screen.
				</p>
			</section>
		{/key}
	{:else}
		<Holding />
	{/if}

	{#if sim.earlier.length}
		<section>
			<h2 class="text-lg font-bold">
				{sim.phase === 'outro' || sim.phase === 'off' ? 'All Entries tonight' : 'Earlier tonight'}
			</h2>
			<ul class="divide-shade-700 divide-y">
				{#each sim.earlier as entry (entry.id)}<EarlierRow {entry} />{/each}
			</ul>
		</section>
	{/if}
</div>
