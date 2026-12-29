import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLiveClient, type LiveStatus, type OpenStream } from './liveClient';

type Handlers = Parameters<OpenStream>[1];

function setup(pollResult: () => Promise<unknown> = () => Promise.resolve({ n: 0 })) {
	const streams: { handlers: Handlers; close: ReturnType<typeof vi.fn> }[] = [];
	const openStream: OpenStream = (_url, handlers) => {
		const close = vi.fn();
		streams.push({ handlers, close });
		return close;
	};
	const fetchState = vi.fn(pollResult);
	const states: unknown[] = [];
	const statuses: LiveStatus[] = [];
	const client = createLiveClient({
		streamUrl: '/stream',
		stateUrl: '/state',
		openStream,
		fetchState,
		onState: (state) => states.push(state),
		onStatus: (status) => statuses.push(status)
	});
	return { client, streams, fetchState, states, statuses };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('live client', () => {
	it('is live once the stream delivers and passes states on', () => {
		const { client, streams, states, statuses } = setup();
		client.start();
		streams[0].handlers.onActivity();
		streams[0].handlers.onState({ n: 1 });
		expect(statuses.at(-1)).toBe('live');
		expect(states).toEqual([{ n: 1 }]);
	});

	it('starts polling every 2 s and goes slow after a stream error', async () => {
		const { client, streams, fetchState, states, statuses } = setup(() =>
			Promise.resolve({ n: 7 })
		);
		client.start();
		streams[0].handlers.onActivity();
		streams[0].handlers.onError();
		await vi.advanceTimersByTimeAsync(2_000);
		expect(fetchState).toHaveBeenCalledTimes(1);
		expect(statuses.at(-1)).toBe('slow');
		expect(states.at(-1)).toEqual({ n: 7 });
		await vi.advanceTimersByTimeAsync(2_000);
		expect(fetchState).toHaveBeenCalledTimes(2);
	});

	it('goes offline when polling fails too', async () => {
		const { client, streams, statuses } = setup(() => Promise.reject(new Error('down')));
		client.start();
		streams[0].handlers.onError();
		await vi.advanceTimersByTimeAsync(2_000);
		expect(statuses.at(-1)).toBe('offline');
	});

	it('falls back to polling after 45 s of silence, and activity resets the wait', async () => {
		const { client, streams, fetchState } = setup();
		client.start();
		streams[0].handlers.onActivity();
		await vi.advanceTimersByTimeAsync(30_000);
		streams[0].handlers.onActivity();
		await vi.advanceTimersByTimeAsync(44_000);
		expect(fetchState).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(3_000);
		expect(streams[0].close).toHaveBeenCalled();
		expect(fetchState).toHaveBeenCalled();
	});

	it('keeps retrying SSE while polling, and stops polling once it is back', async () => {
		const { client, streams, fetchState, statuses } = setup();
		client.start();
		streams[0].handlers.onError();
		await vi.advanceTimersByTimeAsync(10_000);
		expect(streams).toHaveLength(2);
		streams[1].handlers.onActivity();
		expect(statuses.at(-1)).toBe('live');
		fetchState.mockClear();
		await vi.advanceTimersByTimeAsync(6_000);
		expect(fetchState).not.toHaveBeenCalled();
	});

	it('stops everything on stop', async () => {
		const { client, streams, fetchState } = setup();
		client.start();
		streams[0].handlers.onError();
		client.stop();
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchState).not.toHaveBeenCalled();
		expect(streams).toHaveLength(1);
	});
});
