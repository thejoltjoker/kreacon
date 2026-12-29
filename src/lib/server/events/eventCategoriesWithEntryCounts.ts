import type { db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import { count, eq } from 'drizzle-orm';
import type { Transaction } from './applyEventCategoryPlan';

export async function eventCategoriesWithEntryCounts(
	executor: typeof db | Transaction,
	eventId: number,
	eventCategories: { categoryId: number }[]
) {
	const rows = await executor
		.select({ categoryId: entries.categoryId, entryCount: count() })
		.from(entries)
		.where(eq(entries.eventId, eventId))
		.groupBy(entries.categoryId);
	const entryCounts = new Map(rows.map((row) => [row.categoryId, row.entryCount]));
	return eventCategories.map((eventCategory) => ({
		categoryId: eventCategory.categoryId,
		entryCount: entryCounts.get(eventCategory.categoryId) ?? 0
	}));
}
