<script lang="ts">
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import Badge from '#lib/components/Badge.svelte';
	import type { Category } from '#lib/server/db/schema/category';
	import type { SelectFile } from '#lib/server/db/schema/file';
	import type { Entry } from '#lib/server/db/schema/entry';
	import type { PublicUser } from '#lib/server/db/schema/user';
	import type { TicketStatus } from '#lib/types/ticketStatus';
	import type { EntryMarks } from '#lib/results/entryMarks';
	import { isEntryTicketHidden } from '#lib/entryVisibility';
	import { cn } from '#lib/utils';
	import { ImageIcon, MusicIcon, VideoIcon } from '@lucide/svelte';
	import EntryGridItemBody from './EntryGridItemBody.svelte';
	import TicketRevokedBadge from './TicketRevokedBadge.svelte';

	interface Props {
		entry: Entry & {
			category: Pick<Category, 'name' | 'mediaType'>;
			preview: Pick<SelectFile, 'url'> | null;
			user: PublicUser;
			ticket?: { status: TicketStatus } | null;
		};
		viewerId?: string;
		marks?: EntryMarks;
	}

	let { entry, viewerId, marks }: Props = $props();

	let ticketRevoked = $derived(
		viewerId != null && entry.userId === viewerId && isEntryTicketHidden(entry.ticket)
	);

	const statusBadgeVariant = $derived(
		entry.status === 'draft' ? 'neutral' : entry.status === 'pending' ? 'tertiary' : 'destructive'
	);

	const showStatusBadge = $derived(['draft', 'pending', 'rejected'].includes(entry.status));
</script>

{#snippet mediaIcon()}
	{#if entry.category.mediaType === 'image'}
		<ImageIcon class="size-2xl transition-all group-hover:scale-125 group-hover:text-white" />
	{:else if entry.category.mediaType === 'video'}
		<VideoIcon class="size-2xl transition-all group-hover:scale-125 group-hover:text-white" />
	{:else if entry.category.mediaType === 'audio'}
		<MusicIcon class="size-2xl transition-all group-hover:scale-125 group-hover:text-white" />
	{/if}
{/snippet}

<div
	class={cn(
		'group grid w-full overflow-hidden rounded-md',
		entry.status === 'rejected' && 'border-destructive bg-pomodoro-700 border-2',
		entry.status === 'pending' && 'border-tertiary border-2',
		entry.status === 'draft' && 'border-shade-300 border-2',
		ticketRevoked && 'border-destructive border-2'
	)}
>
	<div
		class={cn(
			'bg-shade-800 text-shade-300 col-start-1 row-start-1 aspect-square h-full w-full overflow-hidden rounded-md text-center',
			entry.status === 'pending' && 'animate-pulse'
		)}
	>
		<a href={`/entries/${entry.id}`} class="relative flex h-full w-full">
			<span class="text-shade-500 absolute z-0 flex h-full w-full items-center justify-center">
				{@render mediaIcon()}
			</span>
			<img
				src={previewUrlOrStandIn(entry)}
				alt={entry.title}
				class={cn(
					'text-shade-300 z-10 h-full w-full object-cover object-center',
					entry.status === 'rejected' && 'opacity-80 grayscale',
					entry.category?.name?.toLowerCase().includes('oldschool graphics') && 'render-pixelated'
				)}
			/>
		</a>
	</div>
	<EntryGridItemBody
		{entry}
		{marks}
		class="items-left p-sm pointer-events-none relative z-20 col-start-1 row-start-1 flex h-full w-full flex-col justify-between"
	>
		{#snippet badge()}
			{#if ticketRevoked}
				<TicketRevokedBadge entryId={entry.id} />
			{:else if showStatusBadge}
				<div class="right-sm top-sm absolute">
					<Badge variant={statusBadgeVariant}>
						{entry.status.toUpperCase()}
					</Badge>
				</div>
			{/if}
		{/snippet}
	</EntryGridItemBody>
</div>
