import type { CreateEventSchema } from '#lib/schemas/eventSchema';
import type { db } from '#lib/server/db';
import { eventCategories, prizes, rules } from '#lib/server/db/schema';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import type { PlanEventCategoryChangeResult } from '#lib/events/planEventCategoryChange';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

type StoredEventCategory = {
	id: number;
	categoryId: number;
};

type AllowedPlan = Extract<PlanEventCategoryChangeResult, { allowed: true }>;

const keptEventCategories = (currentEventCategories: StoredEventCategory[], plan: AllowedPlan) =>
	currentEventCategories.filter(
		(eventCategory) =>
			!plan.toRemove.some((removed) => removed.categoryId === eventCategory.categoryId)
	);

async function deleteRemovedEventCategories(
	trx: Transaction,
	currentEventCategories: StoredEventCategory[],
	plan: AllowedPlan
) {
	const removedIds = currentEventCategories
		.filter((eventCategory) =>
			plan.toRemove.some((removed) => removed.categoryId === eventCategory.categoryId)
		)
		.map((eventCategory) => eventCategory.id);

	if (removedIds.length === 0) return;

	await trx.delete(prizes).where(inArray(prizes.categoryId, removedIds));
	await trx.delete(rules).where(inArray(rules.categoryId, removedIds));
	await trx.delete(eventCategories).where(inArray(eventCategories.id, removedIds));
}

async function insertAddedEventCategories(trx: Transaction, eventId: number, plan: AllowedPlan) {
	if (plan.toAdd.length === 0) return [];
	return trx
		.insert(eventCategories)
		.values(plan.toAdd.map((categoryId) => ({ eventId, categoryId })))
		.returning();
}

async function replaceEventRules(
	trx: Transaction,
	eventId: number,
	formRules: CreateEventSchema['rules']
) {
	await trx.delete(rules).where(and(eq(rules.eventId, eventId), isNull(rules.categoryId)));

	const eventRuleValues = (formRules ?? [])
		.filter((rule) => rule.text.length > 0)
		.map((rule) => ({
			text: rule.text,
			eventId
		}));

	if (eventRuleValues.length > 0) {
		await trx.insert(rules).values(eventRuleValues);
	}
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

async function replaceCategoryRules(
	trx: Transaction,
	keptByCategoryId: Map<number, StoredEventCategory>,
	formCategories: CreateEventSchema['categories']
) {
	for (const formCategory of formCategories) {
		const stored = keptByCategoryId.get(formCategory.categoryId);
		if (formCategory.categoryId <= 0 || stored == null) continue;
		await writeCategoryRules(trx, stored.id, formCategory.rules);
	}
}

export async function applyEventCategoryPlan(
	trx: Transaction,
	eventId: number,
	plan: AllowedPlan,
	currentEventCategories: StoredEventCategory[],
	formCategories: CreateEventSchema['categories'],
	formRules: CreateEventSchema['rules']
) {
	const keptByCategoryId = new Map(
		keptEventCategories(currentEventCategories, plan).map((eventCategory) => [
			eventCategory.categoryId,
			eventCategory
		])
	);

	await deleteRemovedEventCategories(trx, currentEventCategories, plan);

	const inserted = await insertAddedEventCategories(trx, eventId, plan);
	for (const insertedCategory of inserted) {
		keptByCategoryId.set(insertedCategory.categoryId, insertedCategory);
	}

	await replaceEventRules(trx, eventId, formRules);
	await replaceCategoryRules(trx, keptByCategoryId, formCategories);
}
