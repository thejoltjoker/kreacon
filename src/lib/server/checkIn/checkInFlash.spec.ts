import { describe, expect, it } from 'vitest';
import { decodeCheckInFlash, encodeCheckInFlash, resolveCheckInFlash } from './checkInFlash';

describe('check-in flash cookie', () => {
	it('round-trips the Event name and slug', () => {
		const value = encodeCheckInFlash({ slug: 'beacon-2026', name: 'Beacon "26" ; ü' });
		expect(decodeCheckInFlash(value)).toEqual({ slug: 'beacon-2026', name: 'Beacon "26" ; ü' });
	});

	it('ignores missing or malformed values', () => {
		expect(decodeCheckInFlash(undefined)).toBeNull();
		expect(decodeCheckInFlash('%7Bnope')).toBeNull();
		expect(decodeCheckInFlash(encodeURIComponent('{"slug":1}'))).toBeNull();
	});
});

describe('resolveCheckInFlash', () => {
	const cookie = encodeCheckInFlash({ slug: 'beacon-2026', name: 'Beacon 2026' });
	const flash = { slug: 'beacon-2026', name: 'Beacon 2026' };

	it('shows the dialog once and clears the cookie on ordinary pages', () => {
		expect(resolveCheckInFlash({ cookie, pathname: '/profile' })).toEqual({
			clear: true,
			flash,
			companion: false
		});
	});

	it('hands the flash to the companion route, which shows its own dialog', () => {
		expect(resolveCheckInFlash({ cookie, pathname: '/events/beacon-2026/live' })).toEqual({
			clear: true,
			flash,
			companion: true
		});
	});

	it('does nothing without a cookie', () => {
		expect(resolveCheckInFlash({ cookie: undefined, pathname: '/' })).toEqual({
			clear: false,
			flash: null,
			companion: false
		});
	});

	it('clears an unreadable cookie without a dialog', () => {
		expect(resolveCheckInFlash({ cookie: '%7Bnope', pathname: '/' })).toEqual({
			clear: true,
			flash: null,
			companion: false
		});
	});
});
