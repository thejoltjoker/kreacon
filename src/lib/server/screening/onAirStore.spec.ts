import { describe, expect, it, vi } from 'vitest';
import { createOnAirStore } from './onAirStore';

function setup() {
	let now = 1_000;
	const store = createOnAirStore({ now: () => now });
	return { store, advance: (ms: number) => (now += ms) };
}

describe('on-air store', () => {
	it('is off for a Screening nobody reported on', () => {
		expect(setup().store.get('mesozoic')).toEqual({ kind: 'off' });
	});

	it('keeps the latest report', () => {
		const { store } = setup();
		store.report('mesozoic', { kind: 'pre-show' });
		store.report('mesozoic', { kind: 'entry', entryId: 'a' });
		expect(store.get('mesozoic')).toEqual({ kind: 'entry', entryId: 'a' });
	});

	it('keeps Screenings apart', () => {
		const { store } = setup();
		store.report('one', { kind: 'outro' });
		expect(store.get('two')).toEqual({ kind: 'off' });
	});

	it('falls to off after 60 s without a report', () => {
		const { store, advance } = setup();
		store.report('e', { kind: 'pre-show' });
		advance(59_999);
		expect(store.get('e')).toEqual({ kind: 'pre-show' });
		advance(1);
		expect(store.get('e')).toEqual({ kind: 'off' });
	});

	it('a repeated report keeps the state alive', () => {
		const { store, advance } = setup();
		store.report('e', { kind: 'pre-show' });
		advance(50_000);
		store.report('e', { kind: 'pre-show' });
		advance(50_000);
		expect(store.get('e')).toEqual({ kind: 'pre-show' });
	});

	it('goes off straight away on an off report', () => {
		const { store } = setup();
		store.report('e', { kind: 'outro' });
		store.report('e', { kind: 'off' });
		expect(store.get('e')).toEqual({ kind: 'off' });
	});

	it('notifies subscribers on change but not on an unchanged repeat', () => {
		const { store } = setup();
		const listener = vi.fn();
		store.subscribe('e', listener);
		store.report('e', { kind: 'pre-show' });
		store.report('e', { kind: 'pre-show' });
		store.report('e', { kind: 'outro' });
		expect(listener.mock.calls).toEqual([[{ kind: 'pre-show' }], [{ kind: 'outro' }]]);
	});

	it('notifies subscribers when the state expires, via sweep', () => {
		const { store, advance } = setup();
		store.report('e', { kind: 'pre-show' });
		const listener = vi.fn();
		store.subscribe('e', listener);
		advance(60_000);
		store.sweep();
		expect(listener).toHaveBeenCalledExactlyOnceWith({ kind: 'off' });
		store.sweep();
		expect(listener).toHaveBeenCalledTimes(1);
	});
});
