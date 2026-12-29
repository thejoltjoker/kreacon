import type { CreateEventSchema } from '#lib/schemas/eventSchema';
import type { db } from '#lib/server/db';
import { eventCategories, prizes, rules } from '#lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';
import type { PlanEventCategoryChangeResult } from '#lib/events/planEventCategoryChange';

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

type StoredEventCategory = {
	id: number;
	categoryId: number;
};

type AllowedPlan = Extract<PlanEventCategoryChangeResult, { allowed: true }>;

type ApplyEventCategoryPlanInput = {
	eventId: number;
	plan: AllowedPlan;
	storedEventCategories: StoredEventCategory[];
	formCategories: CreateEventSchema['categories'];
};

async function deleteEventCategories(trx: Transaction, eventCategoryIds: number[]) {
	if (eventCategoryIds.length === 0) return;

	await trx.delete(prizes).where(inArray(prizes.categoryId, eventCategoryIds));
	await trx.delete(rules).where(inArray(rules.categoryId, eventCategoryIds));
	await trx.delete(eventCategories).where(inArray(eventCategories.id, eventCategoryIds));
}

async function insertAddedEventCategories(trx: Transaction, eventId: number, plan: AllowedPlan) {
	if (plan.toAdd.length === 0) return [];
	return trx
		.insert(eventCategories)
		.values(plan.toAdd.map((categoryId) => ({ eventId, categoryId })))
		.returning();
}

async function writeCategoryRules(
	trx: Transaction,
	eventCategoryId: number,
	formRules: CreateEventSchema['categories'][number]['rules']
) {
	await trx.delete(rules).where(eq(rules.categoryId, eventCategoryId));

	const categoryRules = (formRules ?? [])
		.filter((rule) => rule.text.length > 0)
		.map((rule) => ({
			text: rule.text,
			categoryId: eventCategoryId
		}));

	if (categoryRules.length > 0) {
		await trx.insert(rules).values(categoryRules);
	}
}

export async function applyEventCategoryPlan(
	trx: Transaction,
	{ eventId, plan, storedEventCategories, formCategories }: ApplyEventCategoryPlanInput
) {
	const removedCategoryIds = new Set(plan.toRemove.map((removed) => removed.categoryId));
	const isRemoved = (eventCategory: StoredEventCategory) =>
		removedCategoryIds.has(eventCategory.categoryId);

	await deleteEventCategories(
		trx,
		storedEventCategories.filter(isRemoved).map((eventCategory) => eventCategory.id)
	);

	const inserted = await insertAddedEventCategories(trx, eventId, plan);
	const eventCategoryByCategoryId = new Map(
		[
			...storedEventCategories.filter((eventCategory) => !isRemoved(eventCategory)),
			...inserted
		].map((eventCategory) => [eventCategory.categoryId, eventCategory])
	);

	for (const formCategory of formCategories) {
		const eventCategory = eventCategoryByCategoryId.get(formCategory.categoryId);
		if (eventCategory == null) continue;
		await writeCategoryRules(trx, eventCategory.id, formCategory.rules);
	}
}
