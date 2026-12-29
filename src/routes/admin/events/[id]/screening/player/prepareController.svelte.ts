import type { ScreeningItem } from '#lib/screening/buildScreeningPlan';
import {
	downloadBlob,
	probeDecode,
	readStorageEstimate,
	requestPersistence
} from '#lib/screening/snapshot/browserIo';
import {
	pendingState,
	summarizeSnapshot,
	type ItemState
} from '#lib/screening/snapshot/itemStatus';
import { prepareSnapshot } from '#lib/screening/snapshot/prepareSnapshot';
import type { SnapshotManifest } from '#lib/screening/snapshot/snapshotManifest';
import { createCacheStorage, type SnapshotStorage } from '#lib/screening/snapshot/snapshotStorage';

const MANIFEST_KEY = 'meta/manifest';

export class PrepareController {
	states = $state<Record<string, ItemState>>({});
	running = $state(false);
	estimate = $state({ usage: 0, quota: 0, persisted: false });
	storageError = $state(false);
	readonly storage: SnapshotStorage;

	constructor(
		eventId: number,
		readonly manifest: SnapshotManifest,
		private readonly plan: ScreeningItem[]
	) {
		this.storage = createCacheStorage(`kreacon-screening-${eventId}`);
		this.states = Object.fromEntries(manifest.items.map((item) => [item.key, pendingState]));
	}

	get items() {
		return this.manifest.items.map((item) => ({
			...item,
			state: this.states[item.key] ?? pendingState
		}));
	}

	get summary() {
		return summarizeSnapshot(
			this.manifest.items.map((item) => item.size),
			this.items.map((item) => item.state)
		);
	}

	async refreshEstimate() {
		this.estimate = await readStorageEstimate();
	}

	async run(onlyFailed = false) {
		if (this.running) return;
		this.running = true;
		try {
			await requestPersistence();
			const items = onlyFailed
				? this.manifest.items.filter((item) => this.states[item.key]?.status === 'failed')
				: this.manifest.items;
			await this.storage.put(
				MANIFEST_KEY,
				new Blob([JSON.stringify({ manifest: this.manifest, plan: this.plan })], {
					type: 'application/json'
				}),
				''
			);
			await prepareSnapshot(items, {
				storage: this.storage,
				download: (url, onProgress) => downloadBlob(url, onProgress),
				probe: probeDecode,
				onChange: (key, state) => (this.states[key] = state)
			});
		} catch {
			this.storageError = true;
		} finally {
			this.running = false;
			await this.refreshEstimate();
		}
	}
}
