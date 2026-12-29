import type { TicketStatus } from '#lib/types/ticketStatus';

type VoteDecision = 'allowed' | 'reject_missing' | 'reject_revoked';

/** A Vote needs an active Ticket, unless the Event has Ticket required off. A revoked Ticket always blocks. */
export function canVote({
	ticketRequired,
	ticket
}: {
	ticketRequired: boolean;
	ticket: { status: TicketStatus } | null | undefined;
}): VoteDecision {
	if (ticket?.status === 'revoked') return 'reject_revoked';
	if (ticket?.status === 'active') return 'allowed';
	return ticketRequired ? 'reject_missing' : 'allowed';
}
