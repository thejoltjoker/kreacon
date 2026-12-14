import { z } from 'zod/v4';

export const issueTicketSchema = z.object({
	userId: z.string().uuid(),
	eventId: z.coerce.number().int().positive()
});
