import type { TicketStatus } from '#lib/types/ticketStatus';

const REVOKED_AT = new Date('2024-06-01T12:00:00.000Z');

export function ticketSeedStatusFields(
	ticket: { status?: TicketStatus; revokedBy?: string },
	revokedByUserId: string | undefined
): {
	status: TicketStatus;
	revokedAt?: Date;
	revokedBy?: string;
} {
	const status = ticket.status ?? 'active';
	if (status !== 'revoked') return { status };
	return {
		status,
		revokedAt: REVOKED_AT,
		revokedBy: revokedByUserId
	};
}

export function ticketSeedRevokedByUsername(ticket: {
	status?: TicketStatus;
	revokedBy?: string;
}): string | undefined {
	if (ticket.status !== 'revoked') return undefined;
	return typeof ticket.revokedBy === 'string' ? ticket.revokedBy : undefined;
}
