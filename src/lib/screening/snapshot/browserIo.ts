export async function downloadBlob(
	url: string,
	onProgress: (loaded: number) => void,
	signal?: AbortSignal
): Promise<Blob> {
	const response = await fetch(url, { signal, cache: 'no-store' });
	if (!response.ok || response.body == null) throw new Error(`Download failed: ${response.status}`);
	const reader = response.body.getReader();
	const chunks: Uint8Array<ArrayBuffer>[] = [];
	let loaded = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value as Uint8Array<ArrayBuffer>);
		loaded += value.byteLength;
		onProgress(loaded);
	}
	return new Blob(chunks, { type: response.headers.get('content-type') ?? '' });
}

export function probeDecode(blob: Blob, type: string | null): Promise<boolean> {
	const kind = (type ?? blob.type).split('/')[0];
	const url = URL.createObjectURL(blob);
	const done = (ok: boolean, resolve: (ok: boolean) => void) => {
		URL.revokeObjectURL(url);
		resolve(ok);
	};
	return new Promise((resolve) => {
		if (kind === 'image') {
			const image = new Image();
			image.onload = () => done(image.naturalWidth > 0, resolve);
			image.onerror = () => done(false, resolve);
			image.src = url;
		} else if (kind === 'video' || kind === 'audio') {
			const media = document.createElement(kind);
			media.preload = 'metadata';
			media.onloadedmetadata = () => done(true, resolve);
			media.onerror = () => done(false, resolve);
			media.src = url;
		} else {
			done(blob.size > 0, resolve);
		}
	});
}

export async function readStorageEstimate() {
	const estimate = await navigator.storage?.estimate?.();
	const persisted = (await navigator.storage?.persisted?.()) ?? false;
	return { usage: estimate?.usage ?? 0, quota: estimate?.quota ?? 0, persisted };
}

export async function requestPersistence() {
	return (await navigator.storage?.persist?.()) ?? false;
}

const positionKey = (eventId: number) => `kreacon-screening-${eventId}-position`;

export function readSavedPosition(eventId: number) {
	try {
		return localStorage.getItem(positionKey(eventId));
	} catch {
		return null;
	}
}

export function writeSavedPosition(eventId: number, value: string) {
	try {
		localStorage.setItem(positionKey(eventId), value);
	} catch {
		return;
	}
}
