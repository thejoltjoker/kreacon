import { describe, expect, it } from 'vitest';
import { isActiveTicket } from './tickets';

describe('isActiveTicket', () => {
	it('treats an active Ticket as valid', () => {
		expect(isActiveTicket({ status: 'active' })).toBe(true);
	});

	it('treats a revoked Ticket as no Ticket', () => {
		expect(isActiveTicket({ status: 'revoked' })).toBe(false);
	});

	it('treats a missing Ticket as no Ticket', () => {
		expect(isActiveTicket(null)).toBe(false);
		expect(isActiveTicket(undefined)).toBe(false);
	});
});
