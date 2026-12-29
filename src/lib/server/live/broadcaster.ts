export type Broadcaster<T> = {
	subscribe: (channel: string, listener: (message: T) => void) => () => void;
	publish: (channel: string, message: T) => void;
	subscriberCount: (channel: string) => number;
};

export function createBroadcaster<T>(): Broadcaster<T> {
	const channels = new Map<string, Set<(message: T) => void>>();
	return {
		subscribe(channel, listener) {
			const listeners = channels.get(channel) ?? new Set();
			listeners.add(listener);
			channels.set(channel, listeners);
			return () => {
				listeners.delete(listener);
				if (listeners.size === 0 && channels.get(channel) === listeners) channels.delete(channel);
			};
		},
		publish(channel, message) {
			for (const listener of [...(channels.get(channel) ?? [])]) {
				try {
					listener(message);
				} catch {
					continue;
				}
			}
		},
		subscriberCount: (channel) => channels.get(channel)?.size ?? 0
	};
}
