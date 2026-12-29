import type { CreateEventSchema } from '#lib/schemas/eventSchema';
import { rules } from '#lib/server/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
import type { Transaction } from './applyEventCategoryPlan';

export async function replaceEventRules(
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
