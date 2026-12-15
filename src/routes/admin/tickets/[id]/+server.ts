import db from '#lib/server/db';
import { tickets } from '#lib/server/db/schema';
import { insertTicketSchema } from '#lib/server/db/schema/ticket';
import { createBackendLogger } from '#lib/server/logger';
import { ticketStatusUpdateValues } from '#lib/server/tickets/updateTicketStatus';
import { ticketStatus } from '#lib/types/ticketStatus';
import { json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod/v4';
import { adminCheck } from '../../utils';
import type { RequestHandler } from './$types';

const logger = createBackendLogger('admin/tickets/[id]');

const updateTicketStatusSchema = z.object({
	status: z.enum(ticketStatus)
});

function parseTicketId(id: string): boolean {
	try {
		insertTicketSchema.pick({ id: true }).parse({ id });
		return true;
	} catch (error) {
		logger.error('Invalid ticket ID', error);
		return false;
	}
}

async function parseStatusBody(request: Request) {
	try {
		const body = await request.json();
		const parsed = updateTicketStatusSchema.safeParse(body);
		if (!parsed.success) {
			logger.error('Invalid ticket status update', parsed.error);
			return null;
		}
		return parsed.data;
	} catch (error) {
		logger.error('Invalid request body', error);
		return null;
	}
}

export const PATCH: RequestHandler = async ({ params, locals, request }) => {
	adminCheck(locals);

	if (!parseTicketId(params.id)) {
		return json({ error: 'Invalid ticket ID' }, { status: StatusCodes.BAD_REQUEST });
	}

	const parsed = await parseStatusBody(request);
	if (!parsed) {
		return json({ error: 'Invalid request body' }, { status: StatusCodes.BAD_REQUEST });
	}

	const [updated] = await db
		.update(tickets)
		.set(ticketStatusUpdateValues(parsed.status, locals.user!.id))
		.where(eq(tickets.id, params.id))
		.returning({ id: tickets.id });

	if (!updated) {
		return json({ error: 'Ticket not found' }, { status: StatusCodes.NOT_FOUND });
	}

	return new Response(null, { status: StatusCodes.NO_CONTENT });
};
