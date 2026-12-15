import { describe, expect, it } from 'vitest';
import { presentEntryDetailPage } from './presentEntryDetail';

describe('presentEntryDetailPage', () => {
	it('returns empty title when entry is missing', () => {
		expect(presentEntryDetailPage(null, undefined)).toEqual({
			entry: null,
			user: undefined,
			isVoted: false,
			title: { text: 'Entries', href: '/entries' },
			isOpenForVoting: false,
			ticketRevoked: false
		});
	});
});
