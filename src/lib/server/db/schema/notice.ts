import { type InferInsertModel, type InferSelectModel, isNull } from 'drizzle-orm';
import { pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { noticeLevels, noticeScopes } from '../../../types/notice';
import { timestamps } from './shared';

export const noticeLevelEnum = pgEnum('notice_level', noticeLevels);
export const noticeScopeEnum = pgEnum('notice_scope', noticeScopes);

const notices = pgTable(
	'notice',
	{
		id: serial('id').primaryKey(),
		level: noticeLevelEnum('level').notNull(),
		scope: noticeScopeEnum('scope').notNull(),
		message: text('message').notNull(),
		startedAt: timestamp('started_at', { mode: 'date' }).notNull().defaultNow(),
		endedAt: timestamp('ended_at', { mode: 'date' }),
		...timestamps
	},
	(table) => [
		uniqueIndex('notice_one_active_per_scope').on(table.scope).where(isNull(table.endedAt))
	]
);

export type Notice = InferSelectModel<typeof notices>;
export type InsertNotice = InferInsertModel<typeof notices>;

export default notices;
