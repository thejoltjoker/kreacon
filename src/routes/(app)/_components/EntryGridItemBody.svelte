<script lang="ts">
	import type { Snippet } from 'svelte';
	import EntryGridItemMeta from './EntryGridItemMeta.svelte';

	interface Props {
		entry: {
			id: string;
			title: string;
			user: { username: string; avatar?: { url?: string | null } | null };
			category: { name: string };
		};
		badge?: Snippet;
		class?: string;
	}

	let {
		entry,
		badge,
		class:
			className = 'items-left p-sm pointer-events-none relative col-start-1 row-start-1 flex h-full w-full flex-col justify-between'
	}: Props = $props();
</script>

<div class={className}>
	{#if badge}{@render badge()}{/if}
	<EntryGridItemMeta
		username={entry.user.username}
		avatarUrl={entry.user.avatar?.url ?? ''}
		title={entry.title}
		categoryName={entry.category.name}
	/>
</div>
