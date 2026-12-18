<script lang="ts">
	// PROTOTYPE variant A: "Podium". Audience Favorite banner, then each Category as a stacked
	// section with a top-3 podium and the remainder as a plain list.
	import { stubCategories, stubFavorite } from './stub';
	import Swatch from './Swatch.svelte';
</script>

<section class="gap-lg flex w-full flex-col">
	<h2 class="text-h2 font-bold">Results</h2>

	<div class="border-shade-700 gap-md p-md flex items-center rounded-lg border">
		<Swatch hue={stubFavorite.entry.hue} class="h-24 w-36 shrink-0" />
		<div>
			<p class="text-shade-300 text-sm">★ Audience Favorite</p>
			<p class="text-h3 font-bold">{stubFavorite.entry.title}</p>
			<p class="text-shade-300">{stubFavorite.entry.creator} · {stubFavorite.category}</p>
		</div>
	</div>

	{#each stubCategories as cat (cat.name)}
		<div class="gap-sm flex flex-col">
			<h3 class="text-h3 font-bold">{cat.name}</h3>
			<div class="gap-sm grid grid-cols-3">
				{#each cat.entries.filter((e) => e.rank <= 3).slice(0, 3) as e (e.id)}
					<div class="border-shade-700 p-sm rounded-lg border">
						<Swatch hue={e.hue} class="mb-2 aspect-video w-full" />
						<p class="text-shade-300 text-sm">#{e.rank}</p>
						<p class="font-bold">{e.title}</p>
						<p class="text-shade-300 text-sm">{e.creator}</p>
					</div>
				{/each}
			</div>
			<ol class="text-shade-300">
				{#each cat.entries.filter((e) => e.rank > 3) as e (e.id)}
					<li>#{e.rank} · {e.title} <span class="text-sm">by {e.creator}</span></li>
				{/each}
			</ol>
		</div>
	{/each}
</section>
