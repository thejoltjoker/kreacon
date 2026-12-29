<script lang="ts">
	import { t } from '#lib/i18n';
	import type { TicketOrigin } from '#lib/types/ticketOrigin';
	import EntityListField from '../EntityListField.svelte';
	import type { Field, Item } from '../types';

	let { field, item }: { field: Field; item: Item } = $props();

	const labelKeys: Record<TicketOrigin, string> = {
		booking: 'booking',
		issue: 'issued',
		check_in: 'check_in'
	};
</script>

{#snippet valueSnippet(value: TicketOrigin)}
	<p class="w-full truncate font-bold">{$t(labelKeys[value])}</p>
{/snippet}
<EntityListField {field} {item} {valueSnippet} />
