import { describe, expect, it } from 'vitest';
import { canPublishResults, resultsVisible } from './resultsPublication';

const publishedAt = new Date('2026-01-10T12:00:00Z');

describe('resultsVisible', () => {
	it('hides unpublished Results from non-Admin viewers', () => {
		expect(resultsVisible({ resultsPublishedAt: null }, { isAdmin: false })).toBe(false);
	});

	it('shows published Results to everyone', () => {
		expect(resultsVisible({ resultsPublishedAt: publishedAt }, { isAdmin: false })).toBe(true);
	});

	it('always shows Results to an Admin', () => {
		expect(resultsVisible({ resultsPublishedAt: null }, { isAdmin: true })).toBe(true);
	});
});

describe('canPublishResults', () => {
	const votingCloseAt = new Date('2026-01-05T00:00:00Z');

	it('rejects publishing while voting is still open', () => {
		expect(canPublishResults({ votingCloseAt }, new Date('2026-01-04T23:59:59Z'))).toBe(false);
	});

	it('allows publishing once voting has closed', () => {
		expect(canPublishResults({ votingCloseAt }, new Date('2026-01-05T00:00:00Z'))).toBe(true);
	});
});
