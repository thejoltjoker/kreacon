import { describe, expect, it } from 'vitest';
import type { CheckInEvent } from './decideCheckIn';
import { createRunningEventsCache } from './runningEventsCache';

const event: CheckInEvent = {
	id: 1,
	slug: 'a',
	name: 'A',
	submissionsOpenAt: new Date('2026-05-01T00:00:00Z'),
	votingCloseAt: new Date('2026-05-20T00:00:00Z'),
	venueNetwork: ['10.0.0.0/8']
};

function setup(ttlMs = 30_000) {
	let loads = 0;
	let clock = 1_000;
	const cache = createRunningEventsCache({
		load: async () => {
			loads += 1;
			return [event];
		},
		ttlMs,
		clock: () => clock
	});
	return {
		cache,
		loads: () => loads,
		advance: (ms: number) => {
			clock += ms;
		}
	};
}

describe('running events cache', () => {
	it('loads once and serves later requests from memory', async () => {
		const { cache, loads } = setup();
		expect(await cache.get()).toEqual([event]);
		await cache.get();
		await cache.get();
		expect(loads()).toBe(1);
	});

	it('reloads after the TTL', async () => {
		const { cache, loads, advance } = setup(1000);
		await cache.get();
		advance(1001);
		await cache.get();
		expect(loads()).toBe(2);
	});

	it('reloads after invalidation', async () => {
		const { cache, loads } = setup();
		await cache.get();
		cache.invalidate();
		await cache.get();
		expect(loads()).toBe(2);
	});

	it('shares one load between concurrent requests', async () => {
		const { cache, loads } = setup();
		await Promise.all([cache.get(), cache.get(), cache.get()]);
		expect(loads()).toBe(1);
	});
});
