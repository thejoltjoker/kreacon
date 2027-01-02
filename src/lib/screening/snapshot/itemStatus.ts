type ItemStatus = 'pending' | 'downloading' | 'ready' | 'failed';

type FailureReason = 'size' | 'decode' | 'network';

export type ItemState = {
	status: ItemStatus;
	loaded: number;
	reason?: FailureReason;
	expectedSize?: number;
	actualSize?: number;
	message?: string;
};

export function knownSize(size: number | null | undefined) {
	return size != null && size > 0 ? size : null;
}

export const pendingState: ItemState = { status: 'pending', loaded: 0 };

export function verifyDownload(input: {
	expectedSize: number | null;
	actualSize: number;
	decodes: boolean;
}):
	| { ok: true }
	| { ok: false; reason: 'decode' }
	| { ok: false; reason: 'size'; expectedSize: number; actualSize: number } {
	const expectedSize = knownSize(input.expectedSize);
	if (expectedSize != null && expectedSize !== input.actualSize) {
		return { ok: false, reason: 'size', expectedSize, actualSize: input.actualSize };
	}
	if (!input.decodes) return { ok: false, reason: 'decode' };
	return { ok: true };
}

export function summarizeSnapshot(sizes: (number | null)[], states: ItemState[]) {
	const count = (status: ItemStatus) => states.filter((s) => s.status === status).length;
	const ready = count('ready');
	const failed = count('failed');
	const knownTotal = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0);
	const allKnown = sizes.every((size) => knownSize(size) != null);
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
