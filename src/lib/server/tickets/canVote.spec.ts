import { describe, expect, it } from 'vitest';
import { canVote, voteRejectionMessage } from './canVote';

describe('canVote', () => {
	describe('Ticket required', () => {
		it('allows an active Ticket', () => {
			expect(canVote({ ticketRequired: true, ticket: { status: 'active' } })).toBe('allowed');
		});
		it('rejects no Ticket as missing', () => {
			expect(canVote({ ticketRequired: true, ticket: null })).toBe('reject_missing');
			expect(canVote({ ticketRequired: true, ticket: undefined })).toBe('reject_missing');
		});
		it('rejects a revoked Ticket as revoked', () => {
			expect(canVote({ ticketRequired: true, ticket: { status: 'revoked' } })).toBe(
				'reject_revoked'
			);
		});
	});

	describe('Ticket not required', () => {
		it('allows an active Ticket', () => {
			expect(canVote({ ticketRequired: false, ticket: { status: 'active' } })).toBe('allowed');
		});
		it('allows no Ticket', () => {
			expect(canVote({ ticketRequired: false, ticket: null })).toBe('allowed');
		});
		it('still rejects a revoked Ticket', () => {
			expect(canVote({ ticketRequired: false, ticket: { status: 'revoked' } })).toBe(
				'reject_revoked'
			);
		});
	});
});

describe('voteRejectionMessage', () => {
	it('names a revoked Ticket', () => {
		expect(voteRejectionMessage('reject_revoked')).toBe('Your Ticket was revoked');
	});

	it('says a missing Ticket is needed', () => {
		expect(voteRejectionMessage('reject_missing')).toBe('Voting needs a Ticket');
	});

	it('says a Ticket is needed when the Entry is gone', () => {
		expect(voteRejectionMessage(null)).toBe('Voting needs a Ticket');
	});
});
