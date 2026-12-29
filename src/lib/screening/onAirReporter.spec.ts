import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OFF, type OnAirState } from './onAir';
import { createOnAirReporter } from './onAirReporter';

const entry: OnAirState = { kind: 'entry', entryId: 'a' };
const outro: OnAirState = { kind: 'outro' };

function setup(send: (state: OnAirState) => Promise<unknown> = () => Promise.resolve()) {
	const sent = vi.fn(send);
	const beacon = vi.fn();
	const reporter = createOnAirReporter({ send: sent, beacon });
	return { reporter, sent, beacon };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('on-air reporter', () => {
	it('sends nothing while Rehearsal is on', () => {
		const { reporter, sent, beacon } = setup();
		reporter.update(entry, true);
		vi.advanceTimersByTime(60_000);
		reporter.leave();
		expect(sent).not.toHaveBeenCalled();
		expect(beacon).not.toHaveBeenCalled();
	});

	it('reports every change and repeats the latest every 10 s', () => {
		const { reporter, sent } = setup();
		reporter.update(entry, false);
		reporter.update(outro, false);
		expect(sent.mock.calls).toEqual([[entry], [outro]]);
		vi.advanceTimersByTime(10_000);
		expect(sent).toHaveBeenLastCalledWith(outro);
		expect(sent).toHaveBeenCalledTimes(3);
	});

	it('does not resend an unchanged state on an unrelated update', () => {
		const { reporter, sent } = setup();
		reporter.update(entry, false);
		reporter.update({ ...entry }, false);
		expect(sent).toHaveBeenCalledTimes(1);
	});

	it('retries quietly: a failed report is repeated on the next beat', async () => {
		const send = vi
			.fn<(state: OnAirState) => Promise<unknown>>()
			.mockRejectedValueOnce(new Error('down'))
			.mockResolvedValue(undefined);
		const reporter = createOnAirReporter({ send, beacon: vi.fn() });
		reporter.update(entry, false);
		await vi.advanceTimersByTimeAsync(10_000);
		expect(send).toHaveBeenCalledTimes(2);
	});

	it('reports off when Rehearsal is switched on mid-show, then stays quiet', () => {
		const { reporter, sent } = setup();
		reporter.update(entry, false);
		reporter.update(entry, true);
		expect(sent).toHaveBeenLastCalledWith(OFF);
		sent.mockClear();
		vi.advanceTimersByTime(30_000);
		expect(sent).not.toHaveBeenCalled();
	});

	it('beacons off on leaving, only if it had been reporting', () => {
		const { reporter, beacon } = setup();
		reporter.update(entry, false);
		reporter.leave();
		expect(beacon).toHaveBeenCalledExactlyOnceWith(OFF);
		reporter.leave();
		expect(beacon).toHaveBeenCalledTimes(1);
	});
});
