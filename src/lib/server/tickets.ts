import { eq } from 'drizzle-orm';
import { tickets } from './db/schema';
import type { TicketStatus } from '#lib/types/ticketStatus';

/** Drizzle condition: Ticket is active (counts as holding a valid Ticket). */
export const activeTicket = eq(tickets.status, 'active');

export const REVOKED_TICKET_READD_ERROR = 'Your ticket for this event was revoked.';
export const ALREADY_ADDED_TICKET_ERROR = "You've already added a ticket for this event.";

/**
 * Message when a User tries to add a Ticket for an Event they already have a row for.
 * Returns null when there is no existing Ticket.
 */
export function getAddTicketConflictMessage(
	existing: { status: TicketStatus } | null | undefined
): string | null {
	if (existing == null) return null;
	if (existing.status === 'revoked') return REVOKED_TICKET_READD_ERROR;
	return ALREADY_ADDED_TICKET_ERROR;
}

export function isActiveTicket(ticket: { status: TicketStatus } | null | undefined): boolean {
	return ticket?.status === 'active';
}
