import { eq } from 'drizzle-orm';
import { tickets } from './db/schema';
import type { TicketOrigin } from '#lib/types/ticketOrigin';
import type { TicketStatus } from '#lib/types/ticketStatus';

/** Drizzle condition: Ticket is active (counts as holding a valid Ticket). */
export const activeTicket = eq(tickets.status, 'active');

export const REVOKED_TICKET_READD_ERROR = 'Your Ticket for this Event was revoked';
export const ALREADY_ADDED_TICKET_ERROR = "You've already added a ticket for this event.";

type AddTicketDecision =
	| { kind: 'insert' }
	| { kind: 'upgrade'; ticketId: string }
	| { kind: 'reject_already_added' }
	| { kind: 'reject_revoked' };

/** Decide what adding a booking code does given the User's existing Ticket for the Event. */
export function decideAddTicketAction(
	existing: { id: string; status: TicketStatus; origin: TicketOrigin } | null | undefined
): AddTicketDecision {
	if (existing == null) return { kind: 'insert' };
	if (existing.status === 'revoked') return { kind: 'reject_revoked' };
	if (existing.origin === 'booking') return { kind: 'reject_already_added' };
	return { kind: 'upgrade', ticketId: existing.id };
}

/** Error message for a rejecting decision; null when the booking code is accepted. */
export function getAddTicketRejectionMessage(decision: AddTicketDecision): string | null {
	if (decision.kind === 'reject_revoked') return REVOKED_TICKET_READD_ERROR;
	if (decision.kind === 'reject_already_added') return ALREADY_ADDED_TICKET_ERROR;
	return null;
}
