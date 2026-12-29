import { describe, expect, it } from 'vitest';
import { decideSubmissionTicket } from './submissionTicket';

describe('decideSubmissionTicket', () => {
	describe('Ticket required on', () => {
		it('uses an active Ticket', () => {
			expect(
				decideSubmissionTicket({
					ticketRequired: true,
					existingTicket: { id: 't1', status: 'active' }
				})
			).toEqual({ kind: 'use_existing', ticketId: 't1' });
		});

		it('rejects a revoked Ticket', () => {
			expect(
				decideSubmissionTicket({
					ticketRequired: true,
					existingTicket: { id: 't1', status: 'revoked' }
				})
			).toEqual({ kind: 'reject_revoked' });
		});

		it('rejects when there is no Ticket', () => {
			expect(decideSubmissionTicket({ ticketRequired: true, existingTicket: null })).toEqual({
				kind: 'reject_missing'
			});
		});
	});

	describe('Ticket required off', () => {
		it('uses an active Ticket', () => {
			expect(
				decideSubmissionTicket({
					ticketRequired: false,
					existingTicket: { id: 't1', status: 'active' }
				})
			).toEqual({ kind: 'use_existing', ticketId: 't1' });
		});

		it('rejects a revoked Ticket instead of issuing a new one', () => {
			expect(
				decideSubmissionTicket({
					ticketRequired: false,
					existingTicket: { id: 't1', status: 'revoked' }
				})
			).toEqual({ kind: 'reject_revoked' });
		});

		it('issues a Ticket when there is none', () => {
			expect(decideSubmissionTicket({ ticketRequired: false, existingTicket: null })).toEqual({
				kind: 'issue'
			});
			expect(decideSubmissionTicket({ ticketRequired: false, existingTicket: undefined })).toEqual({
				kind: 'issue'
			});
		});
	});
});
