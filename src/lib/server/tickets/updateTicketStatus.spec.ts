import { describe, expect, it } from 'vitest';
import { ticketStatusUpdateValues } from './updateTicketStatus';

describe('ticketStatusUpdateValues', () => {
	it('sets revoke metadata when status is revoked', () => {
		const values = ticketStatusUpdateValues('revoked', 'admin-1');
		expect(values.status).toBe('revoked');
		expect(values.revokedBy).toBe('admin-1');
		expect(values.revokedAt).toBeInstanceOf(Date);
	});

	it('clears revoke metadata when status is active', () => {
		expect(ticketStatusUpdateValues('active', 'admin-1')).toEqual({
			status: 'active',
			revokedAt: null,
			revokedBy: null
		});
	});
});
