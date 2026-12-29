<script lang="ts">
	import { t } from '#lib/i18n';
	import { formatBytes } from '#lib/screening/snapshot/formatBytes';
	import type { ItemState } from '#lib/screening/snapshot/itemStatus';
	import type { SnapshotItemKind } from '#lib/screening/snapshot/snapshotManifest';

	type Row = { key: string; kind: SnapshotItemKind; label: string; state: ItemState };

	let {
		eventName,
		rows,
		progress,
		isReady,
		readyCount,
		failedCount,
		running,
		storageError = false,
		usage,
		quota,
		persisted,
		onprepare,
		onretry,
		onstart
	}: {
		eventName: string;
		rows: Row[];
		progress: number;
		isReady: boolean;
		readyCount: number;
		failedCount: number;
		running: boolean;
		storageError?: boolean;
		usage: number;
		quota: number;
		persisted: boolean;
		onprepare: () => void;
		onretry: () => void;
		onstart: () => void;
	} = $props();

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

<div class="absolute inset-0 flex flex-col gap-4 overflow-hidden bg-neutral-950 p-8 text-white">
	<header class="flex items-baseline justify-between gap-4">
		<h1 class="text-2xl font-bold">{$t('Prepare')}: {eventName}</h1>
		<p class="text-sm text-neutral-300" data-testid="storage-info">
			{$t('Storage')}: {formatBytes(usage)} / {formatBytes(quota)}
			{persisted ? $t('Persistent') : $t('Not persistent')}
		</p>
	</header>

	<div
		class="h-3 w-full overflow-hidden rounded bg-neutral-800"
		role="progressbar"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(progress * 100)}
	>
		<div class="h-full bg-green-500" style:width="{progress * 100}%"></div>
	</div>

	<p class="text-lg font-semibold" data-testid="prepare-summary">
		{#if isReady}
			{$t('Ready')}
		{:else}
			{readyCount} / {rows.length}
		{/if}
	</p>

	{#if storageError}
		<p class="rounded bg-red-900 p-3" role="alert">{$t('Browser storage is unavailable')}</p>
	{/if}
	{#if !isReady && !running && rows.length > 0 && readyCount > 0 && failedCount > 0}
		<p class="rounded bg-yellow-900 p-3" role="alert">
			{$t('Some files are not ready. Starting now may stream them during the show.')}
		</p>
	{/if}

	<ul class="min-h-0 flex-1 divide-y divide-neutral-800 overflow-y-auto" data-testid="prepare-list">
		{#each rows as row (row.key)}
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
		{/each}
	</ul>

	<footer class="flex gap-3">
		<button
			type="button"
			class="rounded bg-white px-4 py-2 font-semibold text-black disabled:opacity-50"
			disabled={running}
			onclick={onprepare}
		>
			{$t('Prepare')}
		</button>
		{#if failedCount > 0}
			<button
				type="button"
				class="rounded bg-neutral-700 px-4 py-2 font-semibold disabled:opacity-50"
				disabled={running}
				onclick={onretry}
			>
				{$t('Retry failed')}
			</button>
		{/if}
		<button
			type="button"
			class="ml-auto rounded bg-neutral-700 px-4 py-2 font-semibold disabled:opacity-50"
			disabled={running}
			onclick={onstart}
		>
			{isReady ? $t('Continue') : $t('Continue anyway')}
		</button>
	</footer>
</div>
