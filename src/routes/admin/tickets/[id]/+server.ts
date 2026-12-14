import db from '#lib/server/db';
import { tickets } from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';
import { insertTicketSchema } from '#lib/server/db/schema/ticket';
import { json } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { createBackendLogger } from '#lib/server/logger';
import { adminCheck } from '../../utils';
import { ticketStatus } from '#lib/types/ticketStatus';
import { z } from 'zod/v4';

const logger = createBackendLogger('admin/tickets/[id]');

const updateTicketStatusSchema = z.object({
	status: z.enum(ticketStatus)
});

export const PATCH: RequestHandler = async ({ params, locals, request }) => {
	adminCheck(locals);

	try {
		insertTicketSchema.pick({ id: true }).parse({ id: params.id });
	} catch (error) {
		logger.error('Invalid ticket ID', error);
		return json({ error: 'Invalid ticket ID' }, { status: StatusCodes.BAD_REQUEST });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch (error) {
		logger.error('Invalid request body', error);
		return json({ error: 'Invalid request body' }, { status: StatusCodes.BAD_REQUEST });
	}

	const parsed = updateTicketStatusSchema.safeParse(body);
	if (!parsed.success) {
		logger.error('Invalid ticket status update', parsed.error);
		return json({ error: 'Invalid request body' }, { status: StatusCodes.BAD_REQUEST });
	}

	const { status } = parsed.data;
	const updateValues =
		status === 'revoked'
			? {
					status: 'revoked' as const,
					revokedAt: new Date(),
					revokedBy: locals.user!.id
				}
			: {
					status: 'active' as const,
					revokedAt: null,
					revokedBy: null
				};

	const [updated] = await db
		.update(tickets)
		.set(updateValues)
		.where(eq(tickets.id, params.id))
		.returning({ id: tickets.id });

	if (!updated) {
		return json({ error: 'Ticket not found' }, { status: StatusCodes.NOT_FOUND });
	}

	return new Response(null, { status: StatusCodes.NO_CONTENT });
};
