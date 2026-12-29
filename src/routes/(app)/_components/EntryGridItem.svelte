<script lang="ts">
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import type { Category } from '#lib/server/db/schema/category';
	import type { SelectFile } from '#lib/server/db/schema/file';
	import type { Entry } from '#lib/server/db/schema/entry';
	import type { PublicUser } from '#lib/server/db/schema/user';
	import type { TicketStatus } from '#lib/types/ticketStatus';
	import type { EntryMarks } from '#lib/results/entryMarks';
	import { isEntryTicketHidden } from '#lib/entryVisibility';
	import StatusIcon from '../entries/_components/StatusIcon.svelte';
	import { cn } from '#lib/utils';
	import EntryGridItemBody from './EntryGridItemBody.svelte';
	import TicketRevokedBadge from './TicketRevokedBadge.svelte';

	interface Props {
		entry: Entry & {
			category: Pick<Category, 'name' | 'mediaType'>;
			preview: Pick<SelectFile, 'url'> | null;
			user: PublicUser;
			ticket?: { status: TicketStatus } | null;
		};
		showTicketRevoked?: boolean;
		marks?: EntryMarks;
	}

	let { entry, showTicketRevoked = false, marks }: Props = $props();
	let ticketRevoked = $derived(showTicketRevoked && isEntryTicketHidden(entry.ticket));
</script>

<div
	class={cn(
		'group grid max-w-full overflow-hidden rounded-md',
		ticketRevoked && 'border-destructive border-2'
	)}
>
	<div class="col-start-1 row-start-1 aspect-square h-full w-full overflow-hidden rounded-md">
		<a href={`/entries/${entry.id}`}>
			<img
				src={previewUrlOrStandIn(entry)}
				alt={entry.title}
				class={cn(
					'h-full w-full object-cover object-center',
					entry.category?.name?.toLowerCase().includes('oldschool graphics') && 'render-pixelated'
				)}
			/>
		</a>
	</div>
	<EntryGridItemBody {entry} {marks}>
		{#snippet badge()}
			{#if ticketRevoked}
				<TicketRevokedBadge entryId={entry.id} />
			{:else if ['draft', 'pending'].includes(entry.status)}
				<div class="right-sm top-sm absolute">
					<StatusIcon status={entry.status} />
				</div>
			{/if}
		{/snippet}
	</EntryGridItemBody>
</div>
