<script lang="ts">
	import { t } from '#lib/i18n';
	import type { NoticeLevel } from '#lib/types/notice';
	import { cn } from '#lib/utils';
	import { InfoIcon, OctagonXIcon, TriangleAlertIcon } from '@lucide/svelte';
	import EntityListField from '../EntityListField.svelte';
	import type { Field, Item } from '../types';

	let { field, item }: { field: Field; item: Item } = $props();
</script>

{#snippet valueSnippet(value: NoticeLevel)}
	<p class="gap-2xs inline-flex w-full items-center font-bold">
		<span class="truncate">{$t(`notice_${value}`)}</span>
		{#if value === 'outage'}
			<OctagonXIcon class="text-destructive size-4" />
		{:else if value === 'warning'}
			<TriangleAlertIcon class="text-tertiary size-4" />
		{:else}
			<InfoIcon class={cn('text-primary-light size-4')} />
		{/if}
	</p>
{/snippet}
<EntityListField {field} {item} {valueSnippet} />
