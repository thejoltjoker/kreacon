import type { ScreeningItem } from '../buildScreeningPlan';
import type { ScreeningTrack } from '../musicTracks';
import { METADATA_PREFIX } from './snapshotDiff';
import { buildSnapshotManifest, type EntryFiles, type SnapshotManifest } from './snapshotManifest';
import type { SnapshotStorage } from './snapshotStorage';

const META_KEY = `${METADATA_PREFIX}manifest`;

type PlayerFiles = EntryFiles & {
	mediaUrl: string | null;
	previewUrl: string | null;
	recordingUrl: string | null;
};

export type PlayerData = {
	event: { name: string; tagline: string };
	plan: ScreeningItem[];
	files: Record<string, PlayerFiles>;
	music: ScreeningTrack[];
	qr: string;
};

export type SnapshotMeta = {
	manifest: SnapshotManifest;
	event: PlayerData['event'];
	plan: ScreeningItem[];
	files: PlayerData['files'];
	music: ScreeningTrack[];
	qr: string;
};

export function buildSnapshotMeta(data: PlayerData): SnapshotMeta {
	return {
		manifest: buildSnapshotManifest(data.plan, data.files, data.music),
		event: { name: data.event.name, tagline: data.event.tagline },
		plan: data.plan,
		files: data.files,
		music: data.music,
		qr: data.qr
	};
}

function sameValue(a: unknown, b: unknown): boolean {
	if (a === b) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a == null || b == null) return false;
	if (Array.isArray(a) !== Array.isArray(b)) return false;
	const keysA = Object.keys(a);
	if (keysA.length !== Object.keys(b).length) return false;
	return keysA.every(
		(key) =>
			key in b &&
			sameValue((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
	);
}

export function isOutOfDate(snapshot: SnapshotMeta, server: SnapshotMeta) {
	return !sameValue(snapshot, server);
}

export async function saveSnapshotMeta(storage: SnapshotStorage, meta: SnapshotMeta) {
	await storage.put(META_KEY, new Blob([JSON.stringify(meta)], { type: 'application/json' }), '');
}

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value != null;
}

function hasArrays(meta: Record<string, unknown>) {
	return (
		Array.isArray((meta.manifest as SnapshotManifest | undefined)?.items) &&
		Array.isArray(meta.plan) &&
		Array.isArray(meta.music)
	);
}

function isSnapshotMeta(value: unknown): value is SnapshotMeta {
	if (!isObject(value)) return false;
	return (
		hasArrays(value) &&
		isObject(value.files) &&
		typeof value.event === 'object' &&
		typeof value.qr === 'string'
	);
}

export async function loadSnapshotMeta(storage: SnapshotStorage): Promise<SnapshotMeta | null> {
	const stored = await storage.get(META_KEY);
	if (stored == null) return null;
	try {
		const parsed: unknown = JSON.parse(await stored.blob.text());
		return isSnapshotMeta(parsed) ? parsed : null;
	} catch {
		return null;
	}
}
