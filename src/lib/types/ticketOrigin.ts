export const ticketOrigin = ['booking', 'issue', 'check_in'] as const;
export type TicketOrigin = (typeof ticketOrigin)[number];
