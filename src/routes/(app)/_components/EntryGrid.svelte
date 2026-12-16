<script lang="ts">
	import type { Category } from '#lib/server/db/schema/category';
	import type { SelectFile } from '#lib/server/db/schema/file';
	import type { Entry } from '#lib/server/db/schema/entry';
	import type { PublicUser } from '#lib/server/db/schema/user';
	import type { TicketStatus } from '#lib/types/ticketStatus';
	import BrowseEntryGridItem from './BrowseEntryGridItem.svelte';
	import EntryGridItem from './EntryGridItem.svelte';

	interface Props {
		entries: (Entry & {
			category: Pick<Category, 'name' | 'mediaType'>;
			preview: Pick<SelectFile, 'url'>;
			user: PublicUser;
			ticket?: { status: TicketStatus } | null;
		})[];
		showTicketRevoked?: boolean;
		viewerId?: string;
		variant?: 'default' | 'browse';
		class?: string;
	}

	let {
		entries,
		showTicketRevoked = false,
		viewerId,
		variant = 'default',
		class: className = 'grid-cols-entries gap-sm md:gap-xl grid w-full'
	}: Props = $props();
</script>

<div class={className}>
	{#each entries as entry (entry.id)}
		{#if variant === 'browse'}
			<BrowseEntryGridItem {entry} {viewerId} />
		{:else}
			<EntryGridItem {entry} {showTicketRevoked} />
		{/if}
	{/each}
</div>
