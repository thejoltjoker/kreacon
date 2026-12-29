<script lang="ts">
	import { t } from '#lib/i18n';
	import type { ItemState } from '#lib/screening/snapshot/itemStatus';
	import type { SnapshotItemKind } from '#lib/screening/snapshot/snapshotManifest';

	let { row }: { row: { key: string; kind: SnapshotItemKind; label: string; state: ItemState } } =
		$props();

	const kindLabels: Record<SnapshotItemKind, string> = {
		music: 'Music',
		'stand-in': 'Stand-in',
		preview: 'Preview',
		media: 'Media',
		recording: 'Recording'
	};
	const statusLabels = {
		pending: 'Pending',
		downloading: 'Downloading',
		ready: 'Ready',
		failed: 'Failed'
	} as const;
	const statusClass = {
		pending: 'bg-neutral-600',
		downloading: 'bg-yellow-400',
		ready: 'bg-green-500',
		failed: 'bg-red-500'
	} as const;
</script>

<li class="flex items-center gap-3 py-1.5 text-sm" data-status={row.state.status}>
	<span class="size-3 shrink-0 rounded-full {statusClass[row.state.status]}"></span>
	<span class="w-24 shrink-0 text-neutral-400">{$t(kindLabels[row.kind])}</span>
	<span class="min-w-0 flex-1 truncate">{row.label}</span>
	<span class="shrink-0">
		{$t(statusLabels[row.state.status])}
		{#if row.state.status === 'failed' && row.state.reason}
			({row.state.reason})
		{/if}
	</span>
</li>
