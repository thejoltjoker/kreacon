import type { TicketStatus } from '#lib/types/ticketStatus';

export type SubmissionTicketDecision =
	| { kind: 'use_existing'; ticketId: string }
	| { kind: 'issue' }
	| { kind: 'reject_revoked' }
	| { kind: 'reject_missing' };

/** Decide which Ticket backs an Entry submission: reuse, issue, or reject. */
export function decideSubmissionTicket({
	ticketRequired,
	existingTicket
}: {
	ticketRequired: boolean;
	existingTicket: { id: string; status: TicketStatus } | null | undefined;
}): SubmissionTicketDecision {
	if (existingTicket?.status === 'active') {
		return { kind: 'use_existing', ticketId: existingTicket.id };
	}
	if (existingTicket) return { kind: 'reject_revoked' };
	return ticketRequired ? { kind: 'reject_missing' } : { kind: 'issue' };
}
