import { describe, expect, it } from 'vitest';
import { checkIssueTicketHolder, decideIssueTicketAction } from './issueTicket';

describe('decideIssueTicketAction', () => {
	it('rejects when an active Ticket already exists', () => {
		expect(decideIssueTicketAction({ id: 't1', status: 'active' })).toEqual({
			kind: 'reject_active'
		});
	});

	it('restores a revoked Ticket', () => {
		expect(decideIssueTicketAction({ id: 't1', status: 'revoked' })).toEqual({
			kind: 'restore',
			ticketId: 't1'
		});
	});

	it('inserts when no Ticket exists', () => {
		expect(decideIssueTicketAction(null)).toEqual({ kind: 'insert' });
		expect(decideIssueTicketAction(undefined)).toEqual({ kind: 'insert' });
	});
});

describe('checkIssueTicketHolder', () => {
	it('rejects missing users', () => {
		expect(checkIssueTicketHolder(null)).toEqual({
			ok: false,
			field: 'userId',
			message: 'User not found'
		});
	});

	it('rejects banned users', () => {
		expect(checkIssueTicketHolder({ status: 'banned' })).toEqual({
			ok: false,
			field: 'userId',
			message: 'User is banned'
		});
	});

	it('accepts active users', () => {
		expect(checkIssueTicketHolder({ status: 'active' })).toEqual({ ok: true });
	});
});
