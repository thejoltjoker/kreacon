import { describe, expect, it } from 'vitest';
import {
	TICKET_REVOKED_OWNER_MESSAGE,
	canPublicViewerSeeEntry,
	canViewerSeeEntry,
	isEntryTicketHidden
} from './entryVisibility';

describe('isEntryTicketHidden', () => {
	it('hides an Entry when the owner has a revoked Ticket', () => {
		expect(isEntryTicketHidden({ status: 'revoked' })).toBe(true);
	});

	it('hides an Entry when the owner has no Ticket', () => {
		expect(isEntryTicketHidden(null)).toBe(true);
		expect(isEntryTicketHidden(undefined)).toBe(true);
	});

	it('does not hide an Entry when the owner has an active Ticket', () => {
		expect(isEntryTicketHidden({ status: 'active' })).toBe(false);
	});
});

describe('canPublicViewerSeeEntry', () => {
	it('shows a published Entry with an active Ticket', () => {
		expect(canPublicViewerSeeEntry({ status: 'published', ticket: { status: 'active' } })).toBe(
			true
		);
	});

	it('hides a published Entry when the Ticket is revoked', () => {
		expect(canPublicViewerSeeEntry({ status: 'published', ticket: { status: 'revoked' } })).toBe(
			false
		);
	});

	it('hides a non-published Entry even with an active Ticket', () => {
		expect(canPublicViewerSeeEntry({ status: 'pending', ticket: { status: 'active' } })).toBe(
			false
		);
	});
});

describe('canViewerSeeEntry', () => {
	const entry = {
		status: 'published',
		userId: 'owner-id',
		ticket: { status: 'revoked' as const }
	};

	it('lets the owner see their Entry when the Ticket is revoked', () => {
		expect(canViewerSeeEntry({ ...entry, viewerId: 'owner-id' })).toBe(true);
	});

	it('hides a revoked holder Entry from other viewers', () => {
		expect(canViewerSeeEntry({ ...entry, viewerId: 'other-id' })).toBe(false);
		expect(canViewerSeeEntry({ ...entry, viewerId: undefined })).toBe(false);
	});

	it('shows a published Entry with an active Ticket to anyone', () => {
		expect(
			canViewerSeeEntry({
				status: 'published',
				userId: 'owner-id',
				ticket: { status: 'active' },
				viewerId: undefined
			})
		).toBe(true);
	});
});

describe('TICKET_REVOKED_OWNER_MESSAGE', () => {
	it('is the fixed message shown to the owner', () => {
		expect(TICKET_REVOKED_OWNER_MESSAGE).toBe('Your Ticket for this Event was revoked');
	});
});
