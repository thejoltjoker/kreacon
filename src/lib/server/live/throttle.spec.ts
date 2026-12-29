import { describe, expect, it } from 'vitest';
import { createThrottle } from './throttle';

describe('throttle', () => {
	it('lets 5 through per key per second and drops the rest', () => {
		const t = 0;
		const throttle = createThrottle({ perSecond: 5, now: () => t });
		const results = Array.from({ length: 8 }, () => throttle.allow('u1'));
		expect(results).toEqual([true, true, true, true, true, false, false, false]);
	});

	it('counts each key on its own', () => {
		const throttle = createThrottle({ perSecond: 5, now: () => 0 });
		for (let i = 0; i < 5; i++) throttle.allow('u1');
		expect(throttle.allow('u1')).toBe(false);
		expect(throttle.allow('u2')).toBe(true);
	});

	it('refills over time', () => {
		let t = 0;
		const throttle = createThrottle({ perSecond: 5, now: () => t });
		for (let i = 0; i < 5; i++) throttle.allow('u1');
		t = 200;
		expect(throttle.allow('u1')).toBe(true);
		expect(throttle.allow('u1')).toBe(false);
		t = 10_000;
		const burst = Array.from({ length: 6 }, () => throttle.allow('u1'));
		expect(burst).toEqual([true, true, true, true, true, false]);
	});
});
