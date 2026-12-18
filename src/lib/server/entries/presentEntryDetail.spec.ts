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
				resultsPublishedAt
			}
		},
		ownerTicket: undefined,
		voteCount: 7
	} as unknown as Result;
}

const owner = { id: 'owner', role: 'user' } as unknown as User;
const other = { id: 'other', role: 'user' } as unknown as User;
const admin = { id: 'admin', role: 'admin' } as unknown as User;

describe('presentEntryDetailPage', () => {
	it('returns empty title when entry is missing', () => {
		expect(presentEntryDetailPage(null, null, false)).toEqual({
			entry: null,
			user: null,
			isVoted: false,
			title: { text: 'Entries', href: '/entries' },
			isOpenForVoting: false,
			ticketRevoked: false,
			voteCount: null
		});
	});

	it('shows the vote count to everyone once results are published', () => {
		const published = detail(new Date('2020-03-01'));
		expect(presentEntryDetailPage(published, null, false).voteCount).toBe(7);
		expect(presentEntryDetailPage(published, other, false).voteCount).toBe(7);
	});

	it('hides the vote count before publish from the owner and other users', () => {
		const unpublished = detail(null);
		expect(presentEntryDetailPage(unpublished, owner, false).voteCount).toBeNull();
		expect(presentEntryDetailPage(unpublished, other, false).voteCount).toBeNull();
		expect(presentEntryDetailPage(unpublished, null, false).voteCount).toBeNull();
	});

	it('shows the vote count to admins before publish', () => {
		expect(presentEntryDetailPage(detail(null), admin, true).voteCount).toBe(7);
	});
});
