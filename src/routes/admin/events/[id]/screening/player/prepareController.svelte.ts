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
import { diffManifests, isStoredCurrent, staleKeys } from '#lib/screening/snapshot/snapshotDiff';
import {
	isOutOfDate,
	loadSnapshotMeta,
	saveSnapshotMeta,
	type SnapshotMeta
} from '#lib/screening/snapshot/snapshotMeta';
import type { SnapshotItem } from '#lib/screening/snapshot/snapshotManifest';
import { createCacheStorage, type SnapshotStorage } from '#lib/screening/snapshot/snapshotStorage';

export class PrepareController {
	states = $state<Record<string, ItemState>>({});
	running = $state(false);
	estimate = $state({ usage: 0, quota: 0, persisted: false });
	storageError = $state(false);
	snapshot = $state.raw<SnapshotMeta | null>(null);
	server = $state.raw<SnapshotMeta>() as SnapshotMeta;
	readonly storage: SnapshotStorage;

	constructor(eventId: number, server: SnapshotMeta) {
		this.storage = createCacheStorage(`kreacon-screening-${eventId}`);
		this.server = server;
		this.setPending(server.manifest.items);
	}

	get meta() {
		return this.snapshot ?? this.server;
	}

	get manifest() {
		return this.meta.manifest;
	}

	get outOfDate() {
		return this.snapshot != null && isOutOfDate(this.snapshot, this.server);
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

	private setPending(items: SnapshotItem[]) {
		for (const item of items) this.states[item.key] = pendingState;
	}

	async refreshEstimate() {
		this.estimate = await readStorageEstimate();
	}

	async restore() {
		try {
			const stored = await loadSnapshotMeta(this.storage);
			if (stored == null) return;
			this.states = {};
			for (const item of stored.manifest.items) {
				const ready = isStoredCurrent(item, await this.storage.get(item.key));
				this.states[item.key] = ready ? { status: 'ready', loaded: item.size ?? 0 } : pendingState;
			}
			this.snapshot = stored;
		} catch {
			this.storageError = true;
		}
	}

	async run(onlyFailed = false) {
		await this.work(async () => {
			const meta = this.meta;
			this.snapshot = meta;
			await saveSnapshotMeta(this.storage, meta);
			return onlyFailed
				? meta.manifest.items.filter((item) => this.states[item.key]?.status === 'failed')
				: meta.manifest.items;
		});
	}

	async reprepare() {
		const previous = this.snapshot;
		if (previous == null) return;
		await this.work(async () => {
			const next = this.server;
			const diff = diffManifests(previous.manifest, next.manifest);
			this.snapshot = next;
			for (const key of diff.removed) delete this.states[key];
			this.setPending([...diff.added, ...diff.changed]);
			await saveSnapshotMeta(this.storage, next);
			for (const key of staleKeys(await this.storage.keys(), next.manifest)) {
				await this.storage.remove(key);
			}
			const notReady = new Set(
				diff.unchanged.filter((key) => this.states[key]?.status !== 'ready')
			);
			return next.manifest.items.filter(
				(item) => diff.added.includes(item) || diff.changed.includes(item) || notReady.has(item.key)
			);
		});
	}

	private async work(choose: () => Promise<SnapshotItem[]>) {
		if (this.running) return;
		this.running = true;
		try {
			await requestPersistence();
			await prepareSnapshot(await choose(), {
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
