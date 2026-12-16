import type { TicketStatus } from '#lib/types/ticketStatus';

export type IssueTicketDecision =
	{ kind: 'reject_active' } | { kind: 'restore'; ticketId: string } | { kind: 'insert' };

/** Decide whether to restore, insert, or reject when issuing a Ticket. */
export function decideIssueTicketAction(
	existing: { id: string; status: TicketStatus } | null | undefined
): IssueTicketDecision {
	if (existing?.status === 'active') return { kind: 'reject_active' };
	if (existing) return { kind: 'restore', ticketId: existing.id };
	return { kind: 'insert' };
}

export type HolderCheckResult = { ok: true } | { ok: false; field: 'userId'; message: string };

export function checkIssueTicketHolder(
	holder: { status: string } | null | undefined
): HolderCheckResult {
	if (!holder) return { ok: false, field: 'userId', message: 'User not found' };
	if (holder.status === 'banned') return { ok: false, field: 'userId', message: 'User is banned' };
	return { ok: true };
}
