import { tickets } from '#lib/server/db/schema';
import { ticketStatus, type TicketStatus } from '#lib/types/ticketStatus';
import { and, eq, type SQL } from 'drizzle-orm';

export function parseTicketStatusParam(statusParam: string | null): TicketStatus | undefined {
	if (statusParam == null) return undefined;
	if (!(ticketStatus as readonly string[]).includes(statusParam)) return undefined;
	return statusParam as TicketStatus;
}

export function buildTicketFilterConditions(opts: {
	userId?: string;
	eventId?: number;
	status?: TicketStatus;
}): SQL | undefined {
	const conditions: SQL[] = [];
	if (opts.userId) conditions.push(eq(tickets.userId, opts.userId));
	if (opts.eventId != null) conditions.push(eq(tickets.eventId, opts.eventId));
	if (opts.status) conditions.push(eq(tickets.status, opts.status));
	return conditions.length > 0 ? and(...conditions) : undefined;
}
