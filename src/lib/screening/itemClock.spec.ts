import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createItemClock } from './itemClock';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createItemClock', () => {
	it('fires when the time elapses', () => {
		const clock = createItemClock();
		const fired = vi.fn();
		clock.begin(1000, fired, false);
		vi.advanceTimersByTime(999);
		expect(fired).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(fired).toHaveBeenCalledOnce();
	});

	it('freezes while paused and resumes with the remaining time', () => {
		const clock = createItemClock();
		const fired = vi.fn();
		clock.begin(1000, fired, false);
		vi.advanceTimersByTime(400);
		clock.pause();
		vi.advanceTimersByTime(5000);
		expect(fired).not.toHaveBeenCalled();
		expect(clock.elapsedMs()).toBe(400);
		clock.resume();
		vi.advanceTimersByTime(599);
		expect(fired).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(fired).toHaveBeenCalledOnce();
	});

	it('can begin paused', () => {
		const clock = createItemClock();
		const fired = vi.fn();
		clock.begin(1000, fired, true);
		vi.advanceTimersByTime(5000);
		expect(fired).not.toHaveBeenCalled();
		expect(clock.elapsedMs()).toBe(0);
	});

	it('tracks elapsed time for items without a timer, and stops cleanly', () => {
		const clock = createItemClock();
		const fired = vi.fn();
		clock.begin(null, fired, false);
		vi.advanceTimersByTime(2500);
		expect(clock.elapsedMs()).toBe(2500);
		clock.begin(1000, fired, false);
		clock.stop();
		vi.advanceTimersByTime(2000);
		expect(fired).not.toHaveBeenCalled();
	});
});
