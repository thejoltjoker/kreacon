import { describe, expect, it } from 'vitest';
import {
	ALREADY_ADDED_TICKET_ERROR,
	getAddTicketConflictMessage,
	REVOKED_TICKET_READD_ERROR
} from './tickets';

describe('getAddTicketConflictMessage', () => {
	it('returns null when the User has no Ticket for the Event', () => {
		expect(getAddTicketConflictMessage(null)).toBeNull();
		expect(getAddTicketConflictMessage(undefined)).toBeNull();
	});

	it('returns a revoked error when the existing Ticket is revoked', () => {
		expect(getAddTicketConflictMessage({ status: 'revoked' })).toBe(REVOKED_TICKET_READD_ERROR);
	});

	it('returns an already-added error when the existing Ticket is active', () => {
		expect(getAddTicketConflictMessage({ status: 'active' })).toBe(ALREADY_ADDED_TICKET_ERROR);
	});
});
