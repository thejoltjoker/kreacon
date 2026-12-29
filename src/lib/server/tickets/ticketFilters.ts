import { tickets } from '#lib/server/db/schema';
import { ticketOrigin, type TicketOrigin } from '#lib/types/ticketOrigin';
import { ticketStatus, type TicketStatus } from '#lib/types/ticketStatus';
import { and, eq, type SQL } from 'drizzle-orm';

export function parseTicketStatusParam(statusParam: string | null): TicketStatus | undefined {
	if (statusParam == null) return undefined;
	if (!(ticketStatus as readonly string[]).includes(statusParam)) return undefined;
	return statusParam as TicketStatus;
}

export function parseTicketOriginParam(originParam: string | null): TicketOrigin | undefined {
	if (originParam == null) return undefined;
	if (!(ticketOrigin as readonly string[]).includes(originParam)) return undefined;
	return originParam as TicketOrigin;
}

export function buildTicketFilterConditions(opts: {
	userId?: string;
	eventId?: number;
	status?: TicketStatus;
	origin?: TicketOrigin;
}): SQL | undefined {
	const conditions: SQL[] = [];
	if (opts.userId) conditions.push(eq(tickets.userId, opts.userId));
	if (opts.eventId != null) conditions.push(eq(tickets.eventId, opts.eventId));
	if (opts.status) conditions.push(eq(tickets.status, opts.status));
	if (opts.origin) conditions.push(eq(tickets.origin, opts.origin));
	return conditions.length > 0 ? and(...conditions) : undefined;
}
