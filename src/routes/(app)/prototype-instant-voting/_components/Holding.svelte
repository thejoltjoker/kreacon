<!-- PROTOTYPE (#292): the non-Entry states: pre-show, category, outro, off. Used by A and B. -->
<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { CheckIcon, CircleIcon } from '@lucide/svelte';
	import { sim } from '../sim.svelte';
	import AuthNotice from './AuthNotice.svelte';

	let checks = $derived([
		{ label: 'Signed in', ok: sim.auth !== 'signed-out' },
		{ label: 'Email verified', ok: sim.auth === 'checked-in' || sim.auth === 'no-ticket' },
		{ label: 'Ticket (checked in on the venue network)', ok: sim.auth === 'checked-in' }
	]);
</script>

<div class="gap-xl flex flex-col items-center py-8 text-center">
	{#if sim.phase === 'pre-show'}
		<p class="text-secondary text-sm font-bold tracking-widest uppercase">
			The Screening starts soon
		</p>
		<h1 class="text-4xl font-bold">Get ready to vote</h1>
		<ul class="gap-xs flex w-full flex-col text-left">
			{#each checks as c (c.label)}
				<li class="gap-xs flex items-center">
					{#if c.ok}<CheckIcon class="size-5 text-green-500" />{:else}<CircleIcon
							class="text-shade-400 size-5"
						/>{/if}
					<span class={c.ok ? '' : 'text-shade-300'}>{c.label}</span>
				</li>
			{/each}
		</ul>
		<div class="w-full text-left"><AuthNotice /></div>
		{#if sim.auth === 'checked-in'}
			<p class="text-shade-300">You're all set. Keep this page open: it follows the big screen.</p>
		{/if}
	{:else if sim.phase === 'category'}
		<p class="text-secondary text-sm font-bold tracking-widest uppercase">
			Up next, Category {sim.index.cat} of {sim.index.cats}
		</p>
		<h1 class="text-4xl font-bold">{sim.category?.category}</h1>
		<p class="text-shade-300">{sim.category?.entries.length} Entries</p>
	{:else if sim.phase === 'outro'}
		<p class="text-secondary text-sm font-bold tracking-widest uppercase">That's the Screening</p>
		<h1 class="text-4xl font-bold">Voting is open</h1>
		<p class="text-shade-300">
			You've voted for {sim.votedCount} Entries. Voting closes Sunday 12:00.
		</p>
	{:else}
		<h1 class="text-3xl font-bold">No Screening playing</h1>
		<p class="text-shade-300">When the Screening starts, this page follows the big screen.</p>
		<Button href="/entries">Browse the gallery</Button>
	{/if}
</div>
