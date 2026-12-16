import { describe, expect, it } from 'vitest';
import { ticketSeedRevokedByUsername, ticketSeedStatusFields } from './ticketSeedValues';

describe('ticketSeedStatusFields', () => {
	it('defaults to active without revoke metadata', () => {
		expect(ticketSeedStatusFields({}, undefined)).toEqual({ status: 'active' });
		expect(ticketSeedStatusFields({ status: 'active' }, undefined)).toEqual({
			status: 'active'
		});
	});

	it('includes revoke metadata for revoked tickets', () => {
		const values = ticketSeedStatusFields({ status: 'revoked' }, 'admin-id');
		expect(values.status).toBe('revoked');
		expect(values.revokedBy).toBe('admin-id');
		expect(values.revokedAt).toEqual(new Date('2024-06-01T12:00:00.000Z'));
	});
});

describe('ticketSeedRevokedByUsername', () => {
	it('returns undefined unless the ticket is revoked with a string revokedBy', () => {
		expect(ticketSeedRevokedByUsername({})).toBeUndefined();
		expect(ticketSeedRevokedByUsername({ status: 'active' })).toBeUndefined();
		expect(ticketSeedRevokedByUsername({ status: 'revoked' })).toBeUndefined();
		expect(ticketSeedRevokedByUsername({ status: 'revoked', revokedBy: 'jane' })).toBe('jane');
	});
});
