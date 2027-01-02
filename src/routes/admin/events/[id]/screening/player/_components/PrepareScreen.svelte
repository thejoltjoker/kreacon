<script lang="ts">
	import { t } from '#lib/i18n';
	import { formatBytes } from '#lib/screening/snapshot/formatBytes';
	import type { ItemState } from '#lib/screening/snapshot/itemStatus';
	import PrepareRow from './PrepareRow.svelte';
	import OutOfDateBanner from './OutOfDateBanner.svelte';
	import ResumeButtons from './ResumeButtons.svelte';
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
		outOfDate = false,
		resume = null,
		onprepare,
		onretry,
		onreprepare,
		onresume,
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
		outOfDate?: boolean;
		resume?: { title: string | null } | null;
		onprepare: () => void;
		onretry: () => void;
		onreprepare: () => void;
		onresume: () => void;
		onstart: () => void;
	} = $props();
</script>

<div class="bg-shade-950 absolute inset-0 flex flex-col gap-4 overflow-hidden p-8 text-white">
	<header class="flex items-baseline justify-between gap-4">
		<h1 class="text-2xl font-bold">{$t('Prepare')}: {eventName}</h1>
		<p class="text-shade-100 text-sm" data-testid="storage-info">
			{$t('Storage')}: {formatBytes(usage)} / {formatBytes(quota)}
			{persisted ? $t('Persistent') : $t('Not persistent')}
		</p>
	</header>

	<div
		class="bg-shade-700 h-3 w-full overflow-hidden rounded"
		role="progressbar"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(progress * 100)}
	>
		<div class="bg-success h-full" style:width="{progress * 100}%"></div>
	</div>

	<p class="text-lg font-semibold" data-testid="prepare-summary">
		{#if isReady}
			{$t('Ready')}
		{:else}
			{readyCount} / {rows.length}
		{/if}
	</p>

	{#if outOfDate}
		<OutOfDateBanner {running} {onreprepare} />
	{/if}

	{#if storageError}
		<p class="bg-pomodoro-900 rounded p-3" role="alert">{$t('Browser storage is unavailable')}</p>
	{/if}
	{#if !isReady && !running && rows.length > 0 && readyCount > 0 && failedCount > 0}
		<p class="bg-sun-900 rounded p-3" role="alert">
			{$t('Some files are not ready. Starting now may stream them during the show.')}
		</p>
	{/if}

	<ul class="divide-shade-700 min-h-0 flex-1 divide-y overflow-y-auto" data-testid="prepare-list">
		{#each rows as row (row.key)}
			<PrepareRow {row} />
		{/each}
	</ul>

	<footer class="flex gap-3">
		<button
			type="button"
			class="bg-shade-50 text-shade-950 rounded px-4 py-2 font-semibold disabled:opacity-50"
			disabled={running}
			onclick={onprepare}
		>
			{$t('Prepare')}
		</button>
		{#if failedCount > 0}
			<button
				type="button"
				class="bg-shade-600 rounded px-4 py-2 font-semibold disabled:opacity-50"
				disabled={running}
				onclick={onretry}
			>
				{$t('Retry failed')}
			</button>
		{/if}
		{#if resume}
			<ResumeButtons title={resume.title} {running} {onresume} {onstart} />
		{:else}
			<button
				type="button"
				class="bg-shade-600 ml-auto rounded px-4 py-2 font-semibold disabled:opacity-50"
				disabled={running}
				onclick={onstart}
			>
				{isReady ? $t('Continue') : $t('Continue anyway')}
			</button>
		{/if}
	</footer>
</div>
