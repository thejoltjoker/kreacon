import { describe, expect, it } from 'vitest';
import { presentEntryDetailPage } from './presentEntryDetail';

type Result = NonNullable<Parameters<typeof presentEntryDetailPage>[0]>;
type User = Parameters<typeof presentEntryDetailPage>[1];

function detail(resultsPublishedAt: Date | null): Result {
	return {
		entry: {
			userId: 'owner',
			votes: [],
			event: {
				id: 1,
				name: 'Event',
				votingOpenAt: new Date('2020-01-01'),
				votingCloseAt: new Date('2020-02-01'),
				resultsPublishedAt,
				ticketRequired: true
			}
		},
		ownerTicket: undefined,
		viewerTicket: undefined,
		voteCount: 7
	} as unknown as Result;
}

const owner = { id: 'owner', role: 'user' } as unknown as User;
const other = { id: 'other', role: 'user' } as unknown as User;
const admin = { id: 'admin', role: 'admin' } as unknown as User;

const visitor = { isAdmin: false };
const adminViewer = { isAdmin: true };

describe('presentEntryDetailPage', () => {
	it('returns empty title when entry is missing', () => {
		expect(presentEntryDetailPage(null, null, visitor)).toEqual({
			entry: null,
			user: null,
			isVoted: false,
			title: { text: 'Entries', href: '/entries' },
			isOpenForVoting: false,
			ticketRevoked: false,
			voteTicket: 'allowed',
			voteCount: null
		});
	});

	it('shows the vote count to everyone once results are published', () => {
		const published = detail(new Date('2020-03-01'));
		expect(presentEntryDetailPage(published, null, visitor).voteCount).toBe(7);
		expect(presentEntryDetailPage(published, other, visitor).voteCount).toBe(7);
	});

	it('hides the vote count before publish from the owner and other users', () => {
		const unpublished = detail(null);
		expect(presentEntryDetailPage(unpublished, owner, visitor).voteCount).toBeNull();
		expect(presentEntryDetailPage(unpublished, other, visitor).voteCount).toBeNull();
		expect(presentEntryDetailPage(unpublished, null, visitor).voteCount).toBeNull();
	});

	it('shows the vote count to admins before publish', () => {
		expect(presentEntryDetailPage(detail(null), admin, adminViewer).voteCount).toBe(7);
	});

	it('does not reveal when Results were published', () => {
		const page = presentEntryDetailPage(detail(new Date('2020-03-01')), other, visitor);
		expect(page.entry?.event).not.toHaveProperty('resultsPublishedAt');
	});

	describe('voteTicket', () => {
		const withViewerTicket = (
			ticketRequired: boolean,
			viewerTicket: { status: 'active' | 'revoked' } | undefined
		) => {
			const base = detail(null);
			return {
				...base,
				entry: { ...base.entry, event: { ...base.entry.event, ticketRequired } },
				viewerTicket
			} as unknown as Result;
		};

		it('is missing for a viewer without a Ticket in a Ticket-required Event', () => {
			expect(
				presentEntryDetailPage(withViewerTicket(true, undefined), other, visitor).voteTicket
			).toBe('missing');
		});
		it('is revoked for a viewer with a revoked Ticket', () => {
			expect(
				presentEntryDetailPage(withViewerTicket(false, { status: 'revoked' }), other, visitor)
					.voteTicket
			).toBe('revoked');
		});
		it('is allowed with an active Ticket, or when Ticket required is off', () => {
			expect(
				presentEntryDetailPage(withViewerTicket(true, { status: 'active' }), other, visitor)
					.voteTicket
			).toBe('allowed');
			expect(
				presentEntryDetailPage(withViewerTicket(false, undefined), other, visitor).voteTicket
			).toBe('allowed');
		});
		it('is allowed for a signed-out viewer, who is sent to sign in instead', () => {
			expect(
				presentEntryDetailPage(withViewerTicket(true, undefined), null, visitor).voteTicket
			).toBe('allowed');
		});
	});
});
