import { type InferInsertModel, type InferSelectModel, relations } from 'drizzle-orm';
import { integer, pgEnum, pgTable, timestamp, uuid, varchar, unique } from 'drizzle-orm/pg-core';
import { ticketOrigin } from '#lib/types/ticketOrigin';
import { ticketStatus } from '#lib/types/ticketStatus';
import events from './event';
import { timestamps } from './shared';
import users from './user';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod/v4';

export const ticketStatusEnum = pgEnum('ticket_status', ticketStatus);
export const ticketOriginEnum = pgEnum('ticket_origin', ticketOrigin);

export const tickets = pgTable(
	'ticket',
	{
		id: varchar({ length: 255 })
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		code: varchar({ length: 255 })
			.notNull()
			.$defaultFn(() => crypto.randomUUID()),
		userId: uuid('user_id').notNull(),
		eventId: integer('event_id').notNull(),
		status: ticketStatusEnum('status').notNull().default('active'),
		origin: ticketOriginEnum('origin').notNull(),
		revokedAt: timestamp('revoked_at', { mode: 'date' }),
		revokedBy: uuid('revoked_by'),
		...timestamps
	},
	(table) => ({
		userEventUnique: unique().on(table.userId, table.eventId)
	})
);

export const insertTicketSchema = createInsertSchema(tickets).extend({
	id: z.string().uuid()
});

export type Ticket = InferSelectModel<typeof tickets>;
export type InsertTicket = InferInsertModel<typeof tickets>;

export const ticketsRelations = relations(tickets, ({ one }) => ({
	user: one(users, {
		fields: [tickets.userId],
		references: [users.id],
		relationName: 'ticketHolder'
	}),
	revokedByUser: one(users, {
		fields: [tickets.revokedBy],
		references: [users.id],
		relationName: 'ticketRevoker'
	}),
	event: one(events, {
		fields: [tickets.eventId],
		references: [events.id]
	})
}));

export default tickets;
