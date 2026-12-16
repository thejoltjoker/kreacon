import type { TicketStatus } from '#lib/types/ticketStatus';

export function ticketStatusUpdateValues(
	status: TicketStatus,
	revokedByUserId: string
):
	| { status: 'revoked'; revokedAt: Date; revokedBy: string }
	| { status: 'active'; revokedAt: null; revokedBy: null } {
	if (status === 'revoked') {
		return {
			status: 'revoked',
			revokedAt: new Date(),
			revokedBy: revokedByUserId
		};
	}
	return {
		status: 'active',
		revokedAt: null,
		revokedBy: null
	};
}
