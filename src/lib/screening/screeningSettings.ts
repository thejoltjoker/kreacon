import {
	DEFAULT_CATEGORY_CARD_MS,
	DEFAULT_ENTRY_CARD_MS,
	DEFAULT_STILL_MS,
	buildScreeningPlan,
	orderCategoryIds,
	type PlanEntry,
	type ScreeningSettings
} from './buildScreeningPlan';

export type StoredScreening = ScreeningSettings;

type ScreeningTimings = Pick<ScreeningSettings, 'categoryCardMs' | 'entryCardMs' | 'stillMs'>;

export type ScreeningInput = Omit<ScreeningSettings, 'frozenEntryOrder'>;

export function resolveScreeningSettings(
	stored: StoredScreening | null,
	{ eventId, eventCategoryIds }: { eventId: number; eventCategoryIds: number[] }
): ScreeningSettings {
	if (stored == null) {
		return {
			categoryOrder: eventCategoryIds,
			seed: eventId,
			locked: false,
			frozenEntryOrder: [],
			categoryCardMs: DEFAULT_CATEGORY_CARD_MS,
			entryCardMs: DEFAULT_ENTRY_CARD_MS,
			stillMs: DEFAULT_STILL_MS
		};
	}
	return {
		...stored,
		categoryOrder: orderCategoryIds(stored.categoryOrder, new Set(eventCategoryIds))
	};
}

export function duplicateScreeningTimings(source: ScreeningTimings): ScreeningTimings {
	return {
		categoryCardMs: source.categoryCardMs,
		entryCardMs: source.entryCardMs,
		stillMs: source.stillMs
	};
}

export function nextScreeningSettings(
	previous: StoredScreening | null,
	input: ScreeningInput,
	entries: PlanEntry[]
): ScreeningSettings {
	if (!input.locked) {
		return { ...input, frozenEntryOrder: [] };
	}
	if (previous?.locked) {
		return {
			...input,
			seed: previous.seed,
			frozenEntryOrder: previous.frozenEntryOrder
		};
	}
	const plan = buildScreeningPlan({ ...input, locked: false, frozenEntryOrder: [] }, entries);
	return {
		...input,
		frozenEntryOrder: plan.flatMap((item) => (item.kind === 'entry' ? [item.entryId] : []))
	};
}
