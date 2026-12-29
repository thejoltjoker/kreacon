<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import type { ResultEntry } from '#lib/results/presentResults';

	interface Props {
		entry: ResultEntry;
		rank: number | null;
	}

	let { entry, rank }: Props = $props();
</script>

<li>
	<a
		href={`/entries/${entry.id}`}
		class="group/thumb rounded-form bg-shade-800 relative isolate grid aspect-square items-center justify-center overflow-hidden"
	>
		<img
			src={entry.previewUrl}
			alt={entry.title}
			class="col-1 row-1 h-full w-full object-cover text-transparent"
		/>
		<div
			class="gap-xs rounded-form col-1 row-1 flex h-full w-full flex-col items-center justify-center bg-transparent opacity-0 backdrop-blur-none transition-all group-hover/thumb:bg-black/60 group-hover/thumb:opacity-100 group-hover/thumb:backdrop-blur-sm"
		>
			<Avatar src={entry.user.avatarUrl ?? ''} username={entry.user.username} size="md" />
			<p class="max-w-full truncate px-2 text-sm font-bold">{entry.user.username}</p>
		</div>
		{#if rank != null}
			<span
				class="px-sm py-3xs absolute top-2 left-2 z-10 rounded-full bg-black/75 text-sm font-bold backdrop-blur"
			>
				#{rank}
			</span>
		{/if}
	</a>
</li>
