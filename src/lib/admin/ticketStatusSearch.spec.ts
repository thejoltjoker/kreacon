import { describe, expect, it } from 'vitest';
import {
	adminTicketsHref,
	ticketOriginSearchParams,
	ticketStatusSearchParams
} from './ticketStatusSearch';

describe('ticketStatusSearchParams', () => {
	it('sets status and clears page', () => {
		const params = ticketStatusSearchParams('page=2&event=1', 'revoked');
		expect(params.get('status')).toBe('revoked');
		expect(params.get('page')).toBeNull();
		expect(params.get('event')).toBe('1');
	});

	it('removes status for all', () => {
		const params = ticketStatusSearchParams('status=active', 'all');
		expect(params.get('status')).toBeNull();
	});
});

describe('adminTicketsHref', () => {
	it('builds tickets paths with and without query', () => {
		expect(adminTicketsHref(ticketStatusSearchParams('', 'all'))).toBe('/admin/tickets');
		expect(adminTicketsHref(ticketStatusSearchParams('', 'revoked'))).toBe(
			'/admin/tickets?status=revoked'
		);
	});
});

describe('ticketOriginSearchParams', () => {
	it('sets origin, keeps other filters and clears page', () => {
		const params = ticketOriginSearchParams('page=2&status=active', 'check_in');
		expect(params.get('origin')).toBe('check_in');
		expect(params.get('page')).toBeNull();
		expect(params.get('status')).toBe('active');
	});

	it('removes origin for all', () => {
		expect(ticketOriginSearchParams('origin=issue', 'all').get('origin')).toBeNull();
	});
});
