import { type InferInsertModel, type InferSelectModel, relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, uuid, varchar } from 'drizzle-orm/pg-core';
import events from './event';
import { timestamps } from './shared';
import {
	DEFAULT_CATEGORY_CARD_MS,
	DEFAULT_ENTRY_CARD_MS,
	DEFAULT_STILL_MS
} from '#lib/screening/buildScreeningPlan';

export const screenings = pgTable('screening', {
	id: serial('id').primaryKey(),
	eventId: integer('event_id')
		.notNull()
		.unique()
		.references(() => events.id, { onDelete: 'cascade' }),
	categoryOrder: integer('category_order').array().notNull().default([]),
	seed: integer('seed').notNull(),
	locked: boolean('locked').notNull().default(false),
	frozenEntryOrder: varchar('frozen_entry_order', { length: 255 }).array().notNull().default([]),
	musicFileIds: uuid('music_file_ids').array().notNull().default([]),
	categoryCardMs: integer('category_card_ms').notNull().default(DEFAULT_CATEGORY_CARD_MS),
	entryCardMs: integer('entry_card_ms').notNull().default(DEFAULT_ENTRY_CARD_MS),
	stillMs: integer('still_ms').notNull().default(DEFAULT_STILL_MS),
	...timestamps
});

export const screeningsRelations = relations(screenings, ({ one }) => ({
	event: one(events, {
		fields: [screenings.eventId],
		references: [events.id]
	})
}));

export type Screening = InferSelectModel<typeof screenings>;
export type InsertScreening = InferInsertModel<typeof screenings>;

export default screenings;
