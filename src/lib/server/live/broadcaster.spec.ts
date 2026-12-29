import { describe, expect, it, vi } from 'vitest';
import { createBroadcaster } from './broadcaster';

describe('broadcaster', () => {
	it('delivers a message to every subscriber of the channel only', () => {
		const broadcaster = createBroadcaster<string>();
		const a = vi.fn();
		const b = vi.fn();
		const other = vi.fn();
		broadcaster.subscribe('x', a);
		broadcaster.subscribe('x', b);
		broadcaster.subscribe('y', other);
		broadcaster.publish('x', 'hi');
		expect(a).toHaveBeenCalledWith('hi');
		expect(b).toHaveBeenCalledWith('hi');
		expect(other).not.toHaveBeenCalled();
	});

	it('stops delivering after unsubscribe and forgets empty channels', () => {
		const broadcaster = createBroadcaster<string>();
		const listener = vi.fn();
		const unsubscribe = broadcaster.subscribe('x', listener);
		expect(broadcaster.subscriberCount('x')).toBe(1);
		unsubscribe();
		broadcaster.publish('x', 'hi');
		expect(listener).not.toHaveBeenCalled();
		expect(broadcaster.subscriberCount('x')).toBe(0);
	});

	it('keeps delivering when one subscriber throws', () => {
		const broadcaster = createBroadcaster<string>();
		const after = vi.fn();
		broadcaster.subscribe('x', () => {
			throw new Error('boom');
		});
		broadcaster.subscribe('x', after);
		broadcaster.publish('x', 'hi');
		expect(after).toHaveBeenCalledWith('hi');
	});
});
