<script lang="ts">
	import type { TicketStatus } from '#lib/types/ticketStatus';
	import capitalize from 'lodash/capitalize';
	import EntityListField from '../EntityListField.svelte';
	import type { Field, Item } from '../types';
	import { CircleCheckIcon, CircleXIcon } from '@lucide/svelte';

	let { field, item }: { field: Field; item: Item } = $props();
</script>

{#snippet valueSnippet(value: TicketStatus)}
	<p class="gap-2xs inline-flex w-full items-center font-bold">
		<span class="truncate">{capitalize(value)}</span>

		<span>
			{#if value === 'active'}
				<CircleCheckIcon class="text-primary size-4" />
			{:else if value === 'revoked'}
				<CircleXIcon class="text-secondary size-4" />
			{/if}
		</span>
	</p>
{/snippet}
<EntityListField {field} {item} {valueSnippet} />
