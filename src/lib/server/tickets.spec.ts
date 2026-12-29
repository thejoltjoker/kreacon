import { describe, expect, it } from 'vitest';
import {
	ALREADY_ADDED_TICKET_ERROR,
	decideAddTicketAction,
	getAddTicketRejectionMessage,
	REVOKED_TICKET_READD_ERROR
} from './tickets';

describe('decideAddTicketAction', () => {
	it('inserts when the User has no Ticket for the Event', () => {
		expect(decideAddTicketAction(null)).toEqual({ kind: 'insert' });
		expect(decideAddTicketAction(undefined)).toEqual({ kind: 'insert' });
	});

	it.each(['issue', 'check_in'] as const)('upgrades an active %s Ticket in place', (origin) => {
		expect(decideAddTicketAction({ id: 't1', status: 'active', origin })).toEqual({
			kind: 'upgrade',
			ticketId: 't1'
		});
	});

	it('rejects an active booking Ticket as already added', () => {
		expect(decideAddTicketAction({ id: 't1', status: 'active', origin: 'booking' })).toEqual({
			kind: 'reject_already_added'
		});
	});

	it.each(['booking', 'issue', 'check_in'] as const)('rejects a revoked %s Ticket', (origin) => {
		expect(decideAddTicketAction({ id: 't1', status: 'revoked', origin })).toEqual({
			kind: 'reject_revoked'
		});
	});
});

describe('getAddTicketRejectionMessage', () => {
	it('maps rejections to messages', () => {
		expect(getAddTicketRejectionMessage({ kind: 'reject_revoked' })).toBe(
			REVOKED_TICKET_READD_ERROR
		);
		expect(getAddTicketRejectionMessage({ kind: 'reject_already_added' })).toBe(
			ALREADY_ADDED_TICKET_ERROR
		);
	});

	it('returns null for insert and upgrade', () => {
		expect(getAddTicketRejectionMessage({ kind: 'insert' })).toBeNull();
		expect(getAddTicketRejectionMessage({ kind: 'upgrade', ticketId: 't1' })).toBeNull();
	});
});
