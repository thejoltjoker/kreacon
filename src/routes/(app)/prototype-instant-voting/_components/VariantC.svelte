<!-- PROTOTYPE (#292) variant C, "Programme": the whole Screening as a running order. Categories are
     headings (upcoming ones show only their name, never their Entries), shown Entries are rows you
     can still vote on, and the Entry on screen opens up in place. The page scrolls to keep it in view. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { slide } from 'svelte/transition';
	import Button from '#lib/components/Button.svelte';
	import { PRESETS, program, sim } from '../sim.svelte';
	import AuthNotice from './AuthNotice.svelte';
	import ConnPill from './ConnPill.svelte';
	import EarlierRow from './EarlierRow.svelte';
	import MoreButton from './MoreButton.svelte';
	import ReactButton from './ReactButton.svelte';
	import Thumb from './Thumb.svelte';
	import VoteToggle from './VoteToggle.svelte';

	let shown = $derived(new Set(sim.earlier.map((e) => e.id)));
	$effect(() => {
		void sim.heard;
		tick().then(() =>
			document.querySelector('[data-now]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
		);
	});
</script>

<div class="gap-md flex flex-col">
	<div class="bg-background sticky top-0 z-10 flex items-center justify-between py-2">
		<p class="font-bold">Tonight's Screening</p>
		<ConnPill />
	</div>

	{#if sim.auth !== 'checked-in'}<AuthNotice />{/if}

	<div class="border-shade-700 pl-md border-l-2" class:opacity-50={sim.phase === 'off'}>
		<p
			class="text-shade-300 py-1 text-sm"
			class:text-white={sim.phase === 'pre-show'}
			class:font-bold={sim.phase === 'pre-show'}
		>
			{sim.phase === 'pre-show' ? 'Starting soon: get ready to vote' : 'Pre-show'}
		</p>

		{#each program as group, gi (group.category)}
			{@const current = sim.category?.category === group.category}
			{@const started = group.entries.some((e) => shown.has(e.id)) || current}
			<section class="pt-md">
				<h2
					class="text-sm font-bold tracking-widest uppercase {current
						? 'text-secondary'
						: started
							? 'text-shade-200'
							: 'text-shade-400'}"
					data-now={sim.phase === 'category' && current ? '' : undefined}
				>
					{gi + 1}. {group.category}
					{#if sim.phase === 'category' && current}<span class="text-tertiary normal-case">
							up next
						</span>{/if}
				</h2>
				<ul class="divide-shade-700 divide-y">
					{#each group.entries as entry (entry.id)}
						{#if sim.entry?.id === entry.id}
							<li class="py-3" data-now transition:slide>
								<div
									class="bg-muted-background p-sm gap-sm -ml-md border-primary flex flex-col rounded-md border-l-4"
								>
									<p class="text-primary-light text-xs font-bold tracking-widest uppercase">
										On screen now
									</p>
									<Thumb {entry} contain class="aspect-video w-full rounded-xs" />
									<div class="gap-sm flex items-start justify-between">
										<div class="min-w-0">
											<p class="text-xl font-bold">{entry.title}</p>
											<p class="text-shade-300 text-sm">{entry.author}</p>
										</div>
										{#if sim.auth === 'checked-in'}<VoteToggle
												entryId={entry.id}
												size="sm"
												class="px-xl h-11 shrink-0 text-base"
											/>{/if}
									</div>
									<div class="-mx-sm px-sm -mt-8 flex gap-2 overflow-x-auto pt-8 pb-1">
										{#each PRESETS as emoji (emoji)}
											<ReactButton entryId={entry.id} {emoji} size={52} class="shrink-0" />
										{/each}
										<MoreButton entryId={entry.id} size={52} class="shrink-0" />
									</div>
								</div>
							</li>
						{:else if shown.has(entry.id)}
							<EarlierRow {entry} />
						{/if}
					{/each}
				</ul>
			</section>
		{/each}

		<p
			class="pt-md pb-16 text-sm"
			class:font-bold={sim.phase === 'outro'}
			class:text-white={sim.phase === 'outro'}
			class:text-shade-400={sim.phase !== 'outro'}
		>
			{#if sim.phase === 'outro'}<span data-now>
					Voting is open. Closes Sunday 12:00.
				</span>{:else}Voting{/if}
		</p>
	</div>

	{#if sim.phase === 'off'}
		<div class="gap-sm flex flex-col items-center text-center">
			<p class="font-bold">No Screening playing</p>
			<Button href="/entries">Browse the gallery</Button>
		</div>
	{/if}
</div>
