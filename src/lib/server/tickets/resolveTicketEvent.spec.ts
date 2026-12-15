import { describe, expect, it } from 'vitest';
import { isValidTicketRef } from './resolveTicketEvent';

describe('isValidTicketRef', () => {
	it('rejects missing refs', () => {
		expect(isValidTicketRef(null)).toBe(false);
		expect(isValidTicketRef(undefined)).toBe(false);
		expect(isValidTicketRef({})).toBe(false);
	});

	it('accepts slug or event name', () => {
		expect(isValidTicketRef({ slug: 'beacon' })).toBe(true);
		expect(isValidTicketRef({ event: 'Beacon' })).toBe(true);
	});
});
