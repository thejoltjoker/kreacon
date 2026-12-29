import type { TicketStatus } from '#lib/types/ticketStatus';

type VoteDecision = 'allowed' | 'reject_missing' | 'reject_revoked';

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

export function voteRejectionMessage(decision: Exclude<VoteDecision, 'allowed'> | null): string {
	return decision === 'reject_revoked' ? 'Your Ticket was revoked' : 'Voting needs a Ticket';
}
