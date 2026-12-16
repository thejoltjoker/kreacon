import { describe, expect, it } from 'vitest';
import { buildTicketFilterConditions, parseTicketStatusParam } from './ticketFilters';

describe('parseTicketStatusParam', () => {
	it('returns undefined for null or unknown values', () => {
		expect(parseTicketStatusParam(null)).toBeUndefined();
		expect(parseTicketStatusParam('bogus')).toBeUndefined();
	});

	it('returns a TicketStatus for known values', () => {
		expect(parseTicketStatusParam('active')).toBe('active');
		expect(parseTicketStatusParam('revoked')).toBe('revoked');
	});
});

describe('buildTicketFilterConditions', () => {
	it('returns undefined when no filters are set', () => {
		expect(buildTicketFilterConditions({})).toBeUndefined();
	});

	it('returns a SQL condition when any filter is set', () => {
		expect(buildTicketFilterConditions({ userId: 'u1' })).toBeDefined();
		expect(buildTicketFilterConditions({ eventId: 1 })).toBeDefined();
		expect(buildTicketFilterConditions({ status: 'active' })).toBeDefined();
		expect(
			buildTicketFilterConditions({ userId: 'u1', eventId: 2, status: 'revoked' })
		).toBeDefined();
	});
});
