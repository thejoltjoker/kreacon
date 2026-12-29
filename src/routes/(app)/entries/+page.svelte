<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/i18n';
	import EntryGrid from '../_components/EntryGrid.svelte';
	import Pagination from '../_components/Pagination.svelte';
	import type { PageData } from './$types';
	import FilterBar from './_components/FilterBar.svelte';

	let { data }: { data: PageData } = $props();

	let entries = $derived(data.entries);
	let categories = $derived(data.categories);
	let events = $derived(data.events);
	let totalCount = $derived(Number(data.totalCount));
	let searchParams = $state(new URLSearchParams(page.url.searchParams.toString()));
	let pageNum = $derived(Number(searchParams.get('page') ?? 1));
	let viewerId = $derived(data.user?.id);

	// TODO Showing loading indicators
	// TODO What happens when a page doesn't exist
	// TODO Handling edge cases (first/last page)
	// TODO Recovery from failed requests
	// TODO Combining pagination with filtering/sorting
</script>

<div class="px-sm md:px-xl w-full">
	<FilterBar {events} {categories} />
</div>
{#if entries.length > 0}
	<EntryGrid
		{entries}
		{viewerId}
		marks={data.marks}
		variant="browse"
		class="grid-cols-entries gap-sm px-sm md:gap-xl md:px-xl grid w-full"
	/>
{:else}
	<div
		class="gap-sm flex h-full min-h-[20vh] grow flex-col items-center justify-center text-center"
	>
		<h2>{$t('No entries yet')}</h2>
		<p>{$t('Check back later for new entries!')}</p>
	</div>
{/if}
<div class="flex w-full items-center justify-center">
	<Pagination page={pageNum} count={totalCount} perPage={30} />
</div>
