import { OFF, type OnAirState } from './onAir';

const ON_AIR_REPORT_MS = 10_000;

type Options = {
	send: (state: OnAirState) => Promise<unknown>;
	beacon: (state: OnAirState) => void;
	intervalMs?: number;
};

const same = (a: OnAirState, b: OnAirState) => JSON.stringify(a) === JSON.stringify(b);

export function createOnAirReporter({ send, beacon, intervalMs = ON_AIR_REPORT_MS }: Options) {
	let latest: OnAirState | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;

	const report = (state: OnAirState) => {
		send(state).catch(() => undefined);
	};

	const stop = () => {
		clearInterval(timer);
		timer = undefined;
	};

	return {
		update(state: OnAirState, rehearsal: boolean) {
			if (rehearsal) {
				if (latest != null) report(OFF);
				latest = undefined;
				stop();
				return;
			}
			if (latest != null && same(latest, state)) return;
			latest = state;
			report(state);
			timer ??= setInterval(() => {
				if (latest != null) report(latest);
			}, intervalMs);
		},
		leave() {
			if (latest == null) return;
			latest = undefined;
			stop();
			beacon(OFF);
		}
	};
}

export function createBrowserOnAirReporter(url: string) {
	const body = (state: OnAirState) => JSON.stringify(state);
	return createOnAirReporter({
		send: (state) =>
			fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: body(state),
				keepalive: true
			}),
		beacon: (state) =>
			navigator.sendBeacon(url, new Blob([body(state)], { type: 'application/json' }))
	});
}
