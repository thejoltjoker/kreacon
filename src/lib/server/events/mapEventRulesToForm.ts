import type { CreateEventSchema } from '#lib/schemas/eventSchema';

type RuleWithText = { text: string };

export type LockedFormRule = CreateEventSchema['rules'][number];

export function mapRulesToLockedFormRules(rules: RuleWithText[]): LockedFormRule[] {
	return rules.map((rule) => ({
		text: rule.text,
		isLocked: true
	}));
}
