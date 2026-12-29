const SSE_PING_MS = 30_000;

type Options<T> = {
	initial: T;
	subscribe: (listener: (message: T) => void) => () => void;
	signal: AbortSignal;
	pingMs?: number;
};

export function sseResponse<T>({ initial, subscribe, signal, pingMs = SSE_PING_MS }: Options<T>) {
	const encoder = new TextEncoder();
	let cleanup = () => {};
	const stream = new ReadableStream<Uint8Array>({
		start(controller) {
			const send = (text: string) => {
				try {
					controller.enqueue(encoder.encode(text));
				} catch {
					cleanup();
				}
			};
			const unsubscribe = subscribe((message) => send(`data: ${JSON.stringify(message)}\n\n`));
			const ping = setInterval(() => send(': ping\n\n'), pingMs);
			let closed = false;
			cleanup = () => {
				if (closed) return;
				closed = true;
				clearInterval(ping);
				unsubscribe();
				try {
					controller.close();
				} catch {
					return;
				}
			};
			send(`data: ${JSON.stringify(initial)}\n\n`);
			if (signal.aborted) cleanup();
			else signal.addEventListener('abort', cleanup, { once: true });
		},
		cancel: () => cleanup()
	});
	return new Response(stream, {
		headers: {
			'content-type': 'text/event-stream',
			'cache-control': 'no-cache, no-transform',
			'x-accel-buffering': 'no'
		}
	});
}
