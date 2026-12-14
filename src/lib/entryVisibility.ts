import type { TicketStatus } from '#lib/types/ticketStatus';

/** Fixed message shown to the owner of Entries hidden because their Ticket is revoked. */
export const TICKET_REVOKED_OWNER_MESSAGE = 'Your Ticket for this Event was revoked';

function isActiveTicketStatus(status: TicketStatus | null | undefined): boolean {
	return status === 'active';
}

/** True when the Entry's owner has no active Ticket for the Entry's Event. */
export function isEntryTicketHidden(ticket: { status: TicketStatus } | null | undefined): boolean {
	return !isActiveTicketStatus(ticket?.status);
}

/** Public surfaces: published Entries whose owner holds an active Ticket. */
export function canPublicViewerSeeEntry(opts: {
	status: string;
	ticket: { status: TicketStatus } | null | undefined;
}): boolean {
	return opts.status === 'published' && isActiveTicketStatus(opts.ticket?.status);
}

/**
 * Whether a viewer may see an Entry.
 * Owners always see their own Entries; others only see publicly visible ones.
 */
export function canViewerSeeEntry(opts: {
	status: string;
	userId: string;
	ticket: { status: TicketStatus } | null | undefined;
	viewerId: string | undefined;
}): boolean {
	if (opts.viewerId != null && opts.viewerId === opts.userId) return true;
	return canPublicViewerSeeEntry(opts);
}
