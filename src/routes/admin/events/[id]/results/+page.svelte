<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="p-sm md:p-xl gap-lg flex w-full max-w-(--breakpoint-md) flex-col">
	<header class="gap-xs flex flex-col">
		<h1 class="text-h2 font-bold">{$t('Results preview')}: {data.event.name}</h1>
		<p class="text-shade-300" data-testid="publication-status">
			{data.event.resultsPublishedAt
				? $t('Results are published')
				: $t('Results are not published')}
		</p>
		<a class="underline" href={resolve('/admin/events')}>{$t('Back to events')}</a>
	</header>

	<section class="gap-sm flex flex-col" data-testid="audience-favorite">
		<h2 class="text-h3 font-bold">{$t('Audience Favorite')}</h2>
		{#if data.preview.audienceFavorite.length === 0}
			<p class="text-shade-300">{$t('No Votes yet')}</p>
		{:else}
			<ul class="gap-xs flex flex-col">
				{#each data.preview.audienceFavorite as entry (entry.entryId)}
					<li>
						<a class="underline" href={`/entries/${entry.entryId}`}>
							{entry.title}
						</a>
						<span class="text-shade-300">{entry.username}</span>
						<span class="text-shade-300">{entry.votes} {$t('Votes')}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	{#each data.preview.categories as category (category.categoryId)}
		<section class="gap-sm flex flex-col" data-testid="category-ranking">
			<h2 class="text-h3 font-bold">{category.name}</h2>
			<ol class="gap-xs flex flex-col">
				{#each category.entries as entry (entry.entryId)}
					<li class="gap-sm flex items-baseline">
						<span class="w-8 font-bold">{entry.rank == null ? '' : `#${entry.rank}`}</span>
						<a class="underline" href={`/entries/${entry.entryId}`}>
							{entry.title}
						</a>
						<span class="text-shade-300">{entry.username}</span>
						<span class="text-shade-300">{entry.votes} {$t('Votes')}</span>
						<span class="text-shade-300">{entry.reactions} {$t('Reactions')}</span>
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</div>
