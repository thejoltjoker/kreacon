<script lang="ts">
	// PROTOTYPE variant C (v3): "Winners wall", mirroring the real entry grid: square tiles in the
	// `grid-cols-entries` grid, rounded, no outer border, title/creator revealed on hover.
	// The "#1 in X" link under a winner jumps to that Category's collapsible full ranking below.
	import { stubCategories, stubFavorite, type StubEntry } from './stub';
	import Swatch from './Swatch.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import { Accordion } from 'bits-ui';
	import { ChevronDownIcon } from '@lucide/svelte';

	const slug = (s: string) => `ranking-${s.toLowerCase().replace(/\s+/g, '-')}`;
	let openItems = $state<string[]>([]);

	function jump(e: MouseEvent, name: string) {
		e.preventDefault();
		if (!openItems.includes(name)) openItems = [...openItems, name];
		requestAnimationFrame(() =>
			document.getElementById(slug(name))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		);
	}
	const winners = stubCategories.flatMap((c) =>
		c.entries.filter((e) => e.rank === 1).map((e) => ({ ...e, category: c.name }))
	);
</script>

{#snippet tile(e: StubEntry, category: string, badge?: string, compact = false)}
	<div class="group/tile relative grid w-full overflow-hidden rounded-md">
		<Swatch hue={e.hue} class="col-start-1 row-start-1 aspect-square w-full" />
		{#if badge}
			<span
				class="px-sm py-3xs absolute top-2 left-2 rounded-full bg-black/75 text-sm font-bold backdrop-blur"
			>
				{badge}
			</span>
		{/if}
		{#if compact}
			<div
				class="gap-xs col-start-1 row-start-1 flex flex-col items-center justify-center bg-transparent opacity-0 backdrop-blur-none transition-all group-hover/tile:bg-black/60 group-hover/tile:opacity-100 group-hover/tile:backdrop-blur-sm"
			>
				<Avatar src="" username={e.creator} size="md" />
				<p class="max-w-full truncate px-2 text-sm font-bold">{e.creator}</p>
			</div>
		{:else}
			<div
				class="p-sm col-start-1 row-start-1 flex flex-col justify-end opacity-100 transition-all duration-300 md:opacity-0 md:group-hover/tile:opacity-100"
			>
				<div class="p-sm rounded-md bg-black/75 backdrop-blur">
					<h3 class="text-lg font-bold">{e.title}</h3>
					<p class="text-shade-300">{e.creator} · {category}</p>
				</div>
			</div>
		{/if}
	</div>
{/snippet}

<section class="gap-xl flex w-full flex-col">
	<h2 class="text-h2 font-bold">Results</h2>

	<ul class="grid-cols-entries gap-sm md:gap-xl grid w-full">
		<li class="gap-xs flex flex-col">
			{@render tile(stubFavorite.entry, stubFavorite.category, '★')}
			<p class="text-sm font-bold">Audience Favorite</p>
		</li>
		{#each winners as e (e.id)}
			<li class="gap-xs flex flex-col">
				{@render tile(e, e.category)}
				<a
					href="#{slug(e.category)}"
					onclick={(ev) => jump(ev, e.category)}
					class="text-sm underline underline-offset-2"
				>
					#1 in {e.category}
				</a>
			</li>
		{/each}
	</ul>

	<Accordion.Root class="w-full" type="multiple" bind:value={openItems}>
		{#each stubCategories as cat (cat.name)}
			<Accordion.Item
				value={cat.name}
				id={slug(cat.name)}
				class="group border-shade-700 scroll-mt-24 border-b"
			>
				<Accordion.Header>
					<Accordion.Trigger
						class="py-sm flex w-full flex-1 items-center justify-between font-bold transition-all select-none [&[data-state=open]>span>svg]:rotate-180"
					>
						<span class="text-h3 w-full text-left font-bold">{cat.name}</span>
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
						{#each cat.entries as e (e.id)}
							<li>{@render tile(e, cat.name, `#${e.rank}`, true)}</li>
						{/each}
					</ul>
				</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
</section>
