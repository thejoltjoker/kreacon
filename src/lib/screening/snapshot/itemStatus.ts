export type ItemStatus = 'pending' | 'downloading' | 'ready' | 'failed';

export type FailureReason = 'size' | 'decode' | 'network';

export type ItemState = { status: ItemStatus; loaded: number; reason?: FailureReason };

export const pendingState: ItemState = { status: 'pending', loaded: 0 };

export function verifyDownload(input: {
	expectedSize: number | null;
	actualSize: number;
	decodes: boolean;
}): { ok: true } | { ok: false; reason: 'size' | 'decode' } {
	if (input.expectedSize != null && input.expectedSize !== input.actualSize) {
		return { ok: false, reason: 'size' };
	}
	if (!input.decodes) return { ok: false, reason: 'decode' };
	return { ok: true };
}

export function summarizeSnapshot(sizes: (number | null)[], states: ItemState[]) {
	const count = (status: ItemStatus) => states.filter((s) => s.status === status).length;
	const ready = count('ready');
	const failed = count('failed');
	const knownTotal = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0);
	const allKnown = sizes.every((size) => size != null && size > 0);
	const progress =
		states.length === 0
			? 0
			: allKnown && knownTotal > 0
				? states.reduce((sum, s, i) => sum + Math.min(s.loaded, sizes[i] ?? 0), 0) / knownTotal
				: ready / states.length;
	return {
		total: states.length,
		ready,
		failed,
		downloading: count('downloading'),
		pending: count('pending'),
		progress,
		isReady: states.length > 0 && ready === states.length,
		startWarning: states.length > 0 && ready !== states.length
	};
}
