<script lang="ts">
	import type { ResultsView } from '#lib/results/presentResults';
	import { t } from '#lib/i18n';
	import { Accordion } from 'bits-ui';
	import { ChevronDownIcon } from '@lucide/svelte';
	import RankedEntryThumb from './RankedEntryThumb.svelte';
	import ResultsWinnerTile from './ResultsWinnerTile.svelte';

	let { results }: { results: ResultsView } = $props();

	let openItems = $state<string[]>([]);

	function jumpToCategory(event: MouseEvent, anchor: string) {
		event.preventDefault();
		if (!openItems.includes(anchor)) openItems = [...openItems, anchor];
		requestAnimationFrame(() =>
			document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		);
	}
</script>

<section class="gap-xl flex w-full flex-col" id="results">
	<h2 class="text-h2 font-bold">{$t('Results')}</h2>

	<ul class="grid-cols-entries gap-sm md:gap-xl grid w-full">
		{#each results.audienceFavorite as entry (entry.id)}
			<li class="gap-xs flex flex-col">
				<ResultsWinnerTile {entry} favorite />
				<p class="text-sm font-bold">{$t('Audience Favorite')}</p>
			</li>
		{/each}
		{#each results.winners as winner (winner.entry.id)}
			<li class="gap-xs flex flex-col">
				<ResultsWinnerTile entry={winner.entry} />
				<a
					href={`#${winner.anchor}`}
					onclick={(event) => jumpToCategory(event, winner.anchor)}
					class="text-sm underline underline-offset-2"
				>
					{$t('#1 in')}
					{winner.categoryName}
				</a>
			</li>
		{/each}
	</ul>

	<Accordion.Root class="w-full" type="multiple" bind:value={openItems}>
		{#each results.categories as category (category.id)}
			<Accordion.Item
				value={category.anchor}
				id={category.anchor}
				class="group border-shade-700 scroll-mt-24 border-b"
			>
				<Accordion.Header>
					<Accordion.Trigger
						class="py-sm flex w-full flex-1 items-center justify-between font-bold transition-all select-none [&[data-state=open]>span>svg]:rotate-180"
					>
						<span class="text-h3 w-full text-left font-bold">{category.name}</span>
						<span
							class="hover:bg-shade-700 inline-flex size-8 items-center justify-center rounded-[7px] bg-transparent transition-all"
						>
							<ChevronDownIcon class="size-lg transition-all duration-200" />
						</span>
					</Accordion.Trigger>
				</Accordion.Header>
				<Accordion.Content
					class="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden tracking-[-0.01em]"
				>
					<ul class="grid-cols-reactions-sm gap-sm pb-lg grid w-full">
						{#each category.entries as entry (entry.id)}
							<RankedEntryThumb {entry} rank={entry.rank} />
						{/each}
					</ul>
				</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
</section>
