<script lang="ts">
	import { t } from '#lib/i18n';
	import type { ScreeningItem } from '#lib/screening/buildScreeningPlan';
	import {
		canPickDirectory,
		measureMediaDuration,
		pickExportDirectory
	} from '#lib/screening/export/browserExport';
	import type { ScreeningTrack } from '#lib/screening/musicTracks';
	import { blobToDataUrl } from '#lib/screening/export/domToPng';
	import { writeExport } from '#lib/screening/export/writeExport';
	import type { EntryFiles } from '#lib/screening/snapshot/snapshotManifest';
	import type { SnapshotStorage } from '#lib/screening/snapshot/snapshotStorage';
	import { createCardRenderer } from './exportCardRenderer';

	let {
		eventSlug,
		eventName,
		tagline,
		qr,
		plan,
		files,
		music,
		storage,
		isReady
	}: {
		eventSlug: string;
		eventName: string;
		tagline: string;
		qr: string;
		plan: ScreeningItem[];
		files: Record<string, EntryFiles>;
		music: ScreeningTrack[];
		storage: SnapshotStorage;
		isReady: boolean;
	} = $props();

	let busy = $state(false);
	let progress = $state<{ done: number; total: number } | null>(null);
	let outcome = $state<'done' | 'failed' | null>(null);
	const supported = canPickDirectory();

	async function run() {
		outcome = null;
		try {
			const directory = await pickExportDirectory();
			if (directory == null) return;
			busy = true;
			const renderCard = await createCardRenderer({
				eventName,
				tagline,
				qr,
				previewDataUrl: async (key) => {
					const stored = await storage.get(key);
					if (stored == null) throw new Error(`${key} is missing from the snapshot`);
					return blobToDataUrl(stored.blob);
				}
			});
			await writeExport({
				eventSlug,
				eventName,
				plan,
				files,
				music,
				storage,
				directory,
				renderCard,
				measureDuration: measureMediaDuration,
				transitions: true,
				onProgress: (done, total) => (progress = { done, total })
			});
			outcome = 'done';
		} catch {
			outcome = 'failed';
		} finally {
			busy = false;
		}
	}
</script>

<div
	class="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 text-white"
	data-testid="export-panel"
>
	<button
		type="button"
		class="rounded bg-neutral-700 px-4 py-2 font-semibold disabled:opacity-50"
		disabled={!isReady || !supported || busy}
		onclick={run}
	>
		{$t('Export for Resolve')}
	</button>
	{#if busy && progress}
		<span class="text-sm">{progress.done} / {progress.total}</span>
	{:else if outcome === 'done'}
		<span class="text-sm" role="status">{$t('Export written')}</span>
	{:else if outcome === 'failed'}
		<span class="text-sm text-red-300" role="alert">{$t('Export failed')}</span>
	{:else if !isReady}
		<span class="text-sm text-neutral-400">{$t('Available when Prepare is Ready')}</span>
	{/if}
</div>
