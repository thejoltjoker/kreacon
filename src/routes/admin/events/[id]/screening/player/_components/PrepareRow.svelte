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
		pending: 'bg-shade-400',
		downloading: 'bg-tertiary',
		ready: 'bg-success',
		failed: 'bg-destructive'
	} as const;

	const failureText = (state: ItemState) => {
		if (state.reason === 'size') {
			return $t('Size mismatch: expected {expected} bytes, got {actual} bytes', {
				expected: String(state.expectedSize),
				actual: String(state.actualSize)
			});
		}
		if (state.reason === 'decode') return $t('The file could not be decoded');
		if (state.reason === 'network') {
			return state.message
				? $t('Download failed: {message}', { message: state.message })
				: $t('Download failed');
		}
		return '';
	};
</script>

<li class="flex flex-wrap items-center gap-3 py-1.5 text-sm" data-status={row.state.status}>
	<span class="size-3 shrink-0 rounded-full {statusClass[row.state.status]}"></span>
	<span class="text-shade-200 w-24 shrink-0">{$t(kindLabels[row.kind])}</span>
	<span class="min-w-0 flex-1 truncate">{row.label}</span>
	<span class="shrink-0">
		{$t(statusLabels[row.state.status])}
	</span>
	{#if row.state.status === 'failed' && row.state.reason}
		<span class="text-destructive basis-full pl-6 text-xs" data-failure-reason={row.state.reason}>
			{failureText(row.state)}
		</span>
	{/if}
</li>
