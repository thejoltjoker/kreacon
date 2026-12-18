<script lang="ts">
	// PROTOTYPE variant B: "Tabs". Audience Favorite as a hero strip; a tab per Category showing a
	// single ranked list with larger rows.
	import { stubCategories, stubFavorite } from './stub';
	import Swatch from './Swatch.svelte';

	let active = $state(stubCategories[0].name);
	const cat = $derived(stubCategories.find((c) => c.name === active)!);
</script>

<section class="gap-md flex w-full flex-col">
	<div
		class="p-lg flex items-end gap-4 rounded-xl"
		style="background: linear-gradient(135deg, hsl({stubFavorite.entry
			.hue} 70% 35%), hsl({(stubFavorite.entry.hue + 60) % 360} 70% 15%));"
	>
		<div>
			<p class="text-sm">★ Audience Favorite</p>
			<p class="text-h2 font-bold">{stubFavorite.entry.title}</p>
			<p>{stubFavorite.entry.creator} · #1 in {stubFavorite.category}</p>
		</div>
	</div>

	<div class="gap-sm flex">
		{#each stubCategories as c (c.name)}
			<button
				onclick={() => (active = c.name)}
				class="px-md py-3xs rounded-full border {active === c.name
					? 'bg-white text-black'
					: 'border-shade-700'}"
			>
				{c.name}
			</button>
		{/each}
	</div>

	<ul class="gap-sm flex flex-col">
		{#each cat.entries as e (e.id)}
			<li class="border-shade-700 gap-md p-sm flex items-center rounded-lg border">
				<span class="w-10 text-center text-2xl font-bold">{e.rank}</span>
				<Swatch hue={e.hue} class="h-14 w-24 shrink-0" />
				<div class="grow">
					<p class="font-bold">{e.title}</p>
					<p class="text-shade-300 text-sm">{e.creator}</p>
				</div>
			</li>
		{/each}
	</ul>
</section>
