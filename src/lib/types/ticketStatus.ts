export const ticketStatus = ['active', 'revoked'] as const;
export type TicketStatus = (typeof ticketStatus)[number];
