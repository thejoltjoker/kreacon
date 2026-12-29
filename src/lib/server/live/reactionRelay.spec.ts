import { describe, expect, it, vi } from 'vitest';
import type { OnAirState } from '#lib/screening/onAir';
import { createReactionRelay } from './reactionRelay';

const onAir = (state: OnAirState) => ({ get: () => state });
const allowAll = { allow: () => true };

describe('reaction relay', () => {
	it('forwards a Reaction to the Entry on screen to subscribers', () => {
		const relay = createReactionRelay({
			onAir: onAir({ kind: 'entry', entryId: 'e1' }),
			throttle: allowAll
		});
		const listener = vi.fn();
		relay.subscribe('slug', listener);
		expect(relay.relay({ slug: 'slug', userId: 'u', entryId: 'e1', value: '🔥' })).toBe(true);
		expect(listener).toHaveBeenCalledWith({ entryId: 'e1', value: '🔥' });
	});

	it('forwards every tap, even with the same emoji', () => {
		const relay = createReactionRelay({
			onAir: onAir({ kind: 'entry', entryId: 'e1' }),
			throttle: allowAll
		});
		const listener = vi.fn();
		relay.subscribe('slug', listener);
		for (let i = 0; i < 3; i++)
			relay.relay({ slug: 'slug', userId: 'u', entryId: 'e1', value: '🔥' });
		expect(listener).toHaveBeenCalledTimes(3);
	});

	it.each<OnAirState>([
		{ kind: 'off' },
		{ kind: 'pre-show' },
		{ kind: 'outro' },
		{ kind: 'category', name: 'x', n: 1, total: 2 },
		{ kind: 'entry', entryId: 'other' }
	])('drops it unless that Entry is on screen (%o)', (state) => {
		const relay = createReactionRelay({ onAir: onAir(state), throttle: allowAll });
		const listener = vi.fn();
		relay.subscribe('slug', listener);
		expect(relay.relay({ slug: 'slug', userId: 'u', entryId: 'e1', value: '🔥' })).toBe(false);
		expect(listener).not.toHaveBeenCalled();
	});

	it('drops it when the User is throttled, keyed by User', () => {
		const allow = vi.fn((userId: string) => userId !== 'spammer');
		const relay = createReactionRelay({
			onAir: onAir({ kind: 'entry', entryId: 'e1' }),
			throttle: { allow }
		});
		const listener = vi.fn();
		relay.subscribe('slug', listener);
		expect(relay.relay({ slug: 'slug', userId: 'spammer', entryId: 'e1', value: '🔥' })).toBe(
			false
		);
		expect(relay.relay({ slug: 'slug', userId: 'ok', entryId: 'e1', value: '🔥' })).toBe(true);
		expect(listener).toHaveBeenCalledOnce();
	});

	it('does not spend throttle tokens on Reactions to an Entry off screen', () => {
		const allow = vi.fn(() => true);
		const relay = createReactionRelay({ onAir: onAir({ kind: 'off' }), throttle: { allow } });
		relay.relay({ slug: 'slug', userId: 'u', entryId: 'e1', value: '🔥' });
		expect(allow).not.toHaveBeenCalled();
	});
});
