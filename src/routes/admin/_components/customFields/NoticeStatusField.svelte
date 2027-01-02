<script lang="ts">
	import { t } from '#lib/i18n';
	import { CircleCheckIcon, CircleXIcon } from '@lucide/svelte';
	import EntityListField from '../EntityListField.svelte';
	import type { Field, Item } from '../types';

	let { field, item }: { field: Field; item: Item } = $props();
</script>

{#snippet valueSnippet(value: 'showing' | 'ended')}
	<p class="gap-2xs inline-flex w-full items-center font-bold">
		<span class="truncate">{$t(`notice_status_${value}`)}</span>
		{#if value === 'showing'}
			<CircleCheckIcon class="text-primary size-4" />
		{:else}
			<CircleXIcon class="text-shade-400 size-4" />
		{/if}
	</p>
{/snippet}
<EntityListField {field} {item} {valueSnippet} />
