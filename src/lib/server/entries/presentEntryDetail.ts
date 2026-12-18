import { isEntryTicketHidden } from '#lib/entryVisibility';
import { isBetweenDates } from '#lib/helpers/isBetweenDates';
import { resultsVisible } from '#lib/results/resultsPublication';
import type { loadVisibleEntryDetail } from './loadEntryDetail';

type EntryDetailResult = Awaited<ReturnType<typeof loadVisibleEntryDetail>>;

function entryTitle(entry: NonNullable<NonNullable<EntryDetailResult>['entry']>) {
	if (!entry.event) return { text: 'Entries', href: '/entries' };
	return { text: entry.event.name, href: `/entries?event=${entry.event.id}` };
}

function isEntryOpenForVoting(entry: NonNullable<NonNullable<EntryDetailResult>['entry']>) {
	return isBetweenDates(new Date(), entry.event.votingOpenAt, entry.event.votingCloseAt);
}

export function presentEntryDetailPage(
	result: EntryDetailResult,
	user: App.Locals['user'],
	viewerIsAdmin: boolean
) {
	if (result == null) {
		return {
			entry: null,
			user,
			isVoted: false,
			title: { text: 'Entries', href: '/entries' },
			isOpenForVoting: false,
			ticketRevoked: false,
			voteCount: null
		};
	}

	const { entry, ownerTicket, voteCount } = result;
	return {
		entry,
		user,
		isVoted: (entry.votes?.length ?? 0) > 0,
		title: entryTitle(entry),
		isOpenForVoting: isEntryOpenForVoting(entry),
		ticketRevoked: isEntryTicketHidden(ownerTicket),
		voteCount: resultsVisible(entry.event, { isAdmin: viewerIsAdmin }) ? voteCount : null
	};
}
