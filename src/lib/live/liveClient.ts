export type LiveStatus = 'live' | 'slow' | 'offline';

type StreamHandlers = {
	onActivity: () => void;
	onState: (state: unknown) => void;
	onError: () => void;
};

export type OpenStream = (url: string, handlers: StreamHandlers) => () => void;

type Options<T> = {
	streamUrl: string;
	stateUrl: string;
	onState: (state: T) => void;
	onStatus: (status: LiveStatus) => void;
	openStream?: OpenStream;
	fetchState?: (url: string) => Promise<unknown>;
	silenceMs?: number;
	pollMs?: number;
	retryMs?: number;
};

function dataOf(block: string): unknown {
	const data = block
		.split('\n')
		.filter((line) => line.startsWith('data:'))
		.map((line) => line.slice(5).trimStart())
		.join('\n');
	try {
		return data === '' ? null : JSON.parse(data);
	} catch {
		return null;
	}
}

async function pumpStream(
	reader: ReadableStreamDefaultReader<string>,
	{ onActivity, onState }: StreamHandlers
) {
	let buffer = '';
	for (;;) {
		const { value, done } = await reader.read();
		if (done) return;
		onActivity();
		buffer += value;
		const blocks = buffer.split('\n\n');
		buffer = blocks.pop() ?? '';
		for (const block of blocks) {
			const data = dataOf(block);
			if (data != null) onState(data);
		}
	}
}

const openFetchStream: OpenStream = (url, handlers) => {
	const controller = new AbortController();
	void (async () => {
		try {
			const response = await fetch(url, {
				signal: controller.signal,
				headers: { accept: 'text/event-stream' }
			});
			if (!response.ok || response.body == null) return handlers.onError();
			await pumpStream(response.body.pipeThrough(new TextDecoderStream()).getReader(), handlers);
			handlers.onError();
		} catch {
			if (!controller.signal.aborted) handlers.onError();
		}
	})();
	return () => controller.abort();
};

const fetchJson = async (url: string) => {
	const response = await fetch(url, { cache: 'no-store' });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.json() as Promise<unknown>;
};

export function createLiveClient<T>({
	streamUrl,
	stateUrl,
	onState,
	onStatus,
	openStream = openFetchStream,
	fetchState = fetchJson,
	silenceMs = 45_000,
	pollMs = 2_000,
	retryMs = 10_000
}: Options<T>) {
	let running = false;
	let closeStream: (() => void) | undefined;
	let silenceTimer: ReturnType<typeof setTimeout> | undefined;
	let retryTimer: ReturnType<typeof setTimeout> | undefined;
	let pollTimer: ReturnType<typeof setInterval> | undefined;
	let status: LiveStatus | undefined;

	const setStatus = (next: LiveStatus) => {
		if (next === status) return;
		status = next;
		onStatus(next);
	};

	const stopPolling = () => {
		clearInterval(pollTimer);
		pollTimer = undefined;
	};

	const armSilence = () => {
		clearTimeout(silenceTimer);
		silenceTimer = setTimeout(fallBack, silenceMs);
	};

	function poll() {
		fetchState(stateUrl).then(
			(state) => {
				if (!running || pollTimer == null) return;
				setStatus('slow');
				onState(state as T);
			},
			() => {
				if (running && pollTimer != null) setStatus('offline');
			}
		);
	}

	function fallBack() {
		clearTimeout(silenceTimer);
		closeStream?.();
		closeStream = undefined;
		if (!running) return;
		pollTimer ??= setInterval(poll, pollMs);
		clearTimeout(retryTimer);
		retryTimer = setTimeout(connect, retryMs);
	}

	function connect() {
		if (!running) return;
		closeStream?.();
		armSilence();
		closeStream = openStream(streamUrl, {
			onActivity() {
				if (!running) return;
				clearTimeout(retryTimer);
				stopPolling();
				setStatus('live');
				armSilence();
			},
			onState: (state) => onState(state as T),
			onError: fallBack
		});
	}

	return {
		start() {
			running = true;
			connect();
		},
		stop() {
			running = false;
			closeStream?.();
			closeStream = undefined;
			clearTimeout(silenceTimer);
			clearTimeout(retryTimer);
			stopPolling();
		}
	};
}
