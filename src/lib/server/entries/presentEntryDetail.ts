import { isEntryTicketHidden } from '#lib/entryVisibility';
import { isBetweenDates } from '#lib/helpers/isBetweenDates';
import { resultsVisible, type ResultsViewer } from '#lib/results/resultsPublication';
import { canVote } from '#lib/server/tickets/canVote';
import type { TicketStatus } from '#lib/types/ticketStatus';
import type { loadVisibleEntryDetail } from './loadEntryDetail';

type EntryDetailResult = Awaited<ReturnType<typeof loadVisibleEntryDetail>>;

function entryTitle(entry: NonNullable<NonNullable<EntryDetailResult>['entry']>) {
	if (!entry.event) return { text: 'Entries', href: '/entries' };
	return { text: entry.event.name, href: `/entries?event=${entry.event.id}` };
}

function isEntryOpenForVoting(entry: NonNullable<NonNullable<EntryDetailResult>['entry']>) {
	return isBetweenDates(new Date(), entry.event.votingOpenAt, entry.event.votingCloseAt);
}

function voteTicketState(
	ticketRequired: boolean,
	viewerTicket: { status: TicketStatus } | undefined,
	user: App.Locals['user']
) {
	if (!user) return 'allowed' as const;
	const decision = canVote({ ticketRequired, ticket: viewerTicket });
	if (decision === 'reject_missing') return 'missing' as const;
	if (decision === 'reject_revoked') return 'revoked' as const;
	return 'allowed' as const;
}

export function presentEntryDetailPage(
	result: EntryDetailResult,
	user: App.Locals['user'],
	viewer: ResultsViewer
) {
	if (result == null) {
		return {
			entry: null,
			user,
			isVoted: false,
			title: { text: 'Entries', href: '/entries' },
			isOpenForVoting: false,
			ticketRevoked: false,
			voteTicket: 'allowed' as const,
			voteCount: null
		};
	}

	const { entry, ownerTicket, viewerTicket, voteCount } = result;
	const { resultsPublishedAt, ...event } = entry.event;
	return {
		entry: { ...entry, event },
		user,
		isVoted: (entry.votes?.length ?? 0) > 0,
		title: entryTitle(entry),
		isOpenForVoting: isEntryOpenForVoting(entry),
		ticketRevoked: isEntryTicketHidden(ownerTicket),
		voteTicket: voteTicketState(entry.event.ticketRequired, viewerTicket, user),
		voteCount: resultsVisible({ resultsPublishedAt }, viewer) ? voteCount : null
	};
}
