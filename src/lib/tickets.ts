import type { TicketStatus } from '#lib/types/ticketStatus';

/** True when the Ticket counts as held (active). Revoked / missing = no Ticket. */
export function isActiveTicket(ticket: { status: TicketStatus } | null | undefined): boolean {
	return ticket?.status === 'active';
}
