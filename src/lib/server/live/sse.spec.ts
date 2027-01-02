import { describe, expect, it, vi } from 'vitest';
import { createBroadcaster } from './broadcaster';
import { sseResponse } from './sse';

async function readChunk(reader: ReadableStreamDefaultReader<Uint8Array>) {
	const { value } = await reader.read();
	return new TextDecoder().decode(value);
}

describe('sseResponse', () => {
	it('sends the right headers', () => {
		const response = sseResponse({
			initial: 1,
			subscribe: () => () => {},
			signal: new AbortController().signal
		});
		expect(response.headers.get('content-type')).toBe('text/event-stream');
		expect(response.headers.get('cache-control')).toBe('no-cache, no-transform');
		expect(response.headers.get('x-accel-buffering')).toBe('no');
	});

	it('sends the state on connect and on each change', async () => {
		const broadcaster = createBroadcaster<{ n: number }>();
		const response = sseResponse({
			initial: { n: 1 },
			subscribe: (listener) => broadcaster.subscribe('c', listener),
			signal: new AbortController().signal
		});
		const reader = response.body!.getReader();
		expect(await readChunk(reader)).toBe('data: {"n":1}\n\n');
		broadcaster.publish('c', { n: 2 });
		expect(await readChunk(reader)).toBe('data: {"n":2}\n\n');
	});

	it('pings every 30 s and unsubscribes on abort', async () => {
		vi.useFakeTimers();
		const unsubscribe = vi.fn();
		const controller = new AbortController();
		const response = sseResponse({
			initial: 1,
			subscribe: () => unsubscribe,
			signal: controller.signal
		});
		const reader = response.body!.getReader();
		await readChunk(reader);
		vi.advanceTimersByTime(30_000);
		expect(await readChunk(reader)).toBe(': ping\n\n');
		controller.abort();
		expect(unsubscribe).toHaveBeenCalledOnce();
		vi.useRealTimers();
	});
});
