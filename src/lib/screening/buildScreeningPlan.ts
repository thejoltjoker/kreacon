import type { MediaType } from '#lib/types/mediaTypes';

export const DEFAULT_CATEGORY_CARD_MS = 5000;
export const DEFAULT_ENTRY_CARD_MS = 5000;
export const DEFAULT_STILL_MS = 15000;

export type ScreeningSettings = {
	categoryOrder: number[];
	seed: number;
	locked: boolean;
	frozenEntryOrder: string[];
	categoryCardMs: number;
	entryCardMs: number;
	stillMs: number;
};

export type PlanEntry = {
	id: string;
	title: string;
	author: string;
	eventCategoryId: number;
	categoryName: string;
	mediaType: MediaType;
	mediaId: string;
	previewId: string | null;
	recordingId: string | null;
	status: string;
	ticketStatus: string;
};

type DurationRule =
	{ rule: 'held' } | { rule: 'fixed'; ms: number } | { rule: 'media' } | { rule: 'manual' };

type WithDuration = { duration: DurationRule };

type CategoryCardItem = WithDuration & {
	kind: 'category-card';
	eventCategoryId: number;
	categoryName: string;
	categoryIndex: number;
	categoryCount: number;
	entryCount: number;
	repeat: boolean;
};

type EntryCardItem = WithDuration & {
	kind: 'entry-card';
	entryId: string;
	title: string;
	author: string;
	categoryName: string;
	n: number;
	total: number;
};

type EntryItem = WithDuration & {
	kind: 'entry';
	entryId: string;
	title: string;
	author: string;
	categoryName: string;
	n: number;
	total: number;
	mediaType: MediaType;
	mediaId: string;
	previewId: string | null;
	recordingId: string | null;
};

export type ScreeningItem =
	| (WithDuration & { kind: 'pre-show' })
	| (WithDuration & { kind: 'title' })
	| CategoryCardItem
	| EntryCardItem
	| EntryItem
	| (WithDuration & { kind: 'hand-operated-end' })
	| (WithDuration & { kind: 'outro' });

type PlannedEntry = { entry: PlanEntry; n: number; total: number };
type CategoryGroup = {
	eventCategoryId: number;
	categoryName: string;
	entries: PlannedEntry[];
};

function mulberry32(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function shuffleBySeed(entries: PlanEntry[], seed: number, eventCategoryId: number) {
	const sorted = [...entries].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
	const random = mulberry32(
		Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(eventCategoryId, 0x85ebca6b)
	);
	for (let i = sorted.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[sorted[i], sorted[j]] = [sorted[j], sorted[i]];
	}
	return sorted;
}

function applyFrozenOrder(entries: PlanEntry[], frozen: string[]) {
	const byId = new Map(entries.map((entry) => [entry.id, entry]));
	const known = frozen.flatMap((id) => {
		const entry = byId.get(id);
		return entry ? [entry] : [];
	});
	const knownIds = new Set(known.map((entry) => entry.id));
	return [...known, ...entries.filter((entry) => !knownIds.has(entry.id))];
}

export function orderCategoryIds(categoryOrder: number[], present: Set<number>) {
	const ordered = categoryOrder.filter(
		(id, index) => present.has(id) && categoryOrder.indexOf(id) === index
	);
	const missing = [...present].filter((id) => !ordered.includes(id)).sort((a, b) => a - b);
	return [...ordered, ...missing];
}

function groupByCategory(settings: ScreeningSettings, entries: PlanEntry[]): CategoryGroup[] {
	const shown = entries.filter(
		(entry) => entry.status === 'published' && entry.ticketStatus !== 'revoked'
	);
	const byCategory = Map.groupBy(shown, (entry) => entry.eventCategoryId);
	return orderCategoryIds(settings.categoryOrder, new Set(byCategory.keys())).map((id) => {
		const inCategory = byCategory.get(id) ?? [];
		const ordered = settings.locked
			? applyFrozenOrder(inCategory, settings.frozenEntryOrder)
			: shuffleBySeed(inCategory, settings.seed, id);
		return {
			eventCategoryId: id,
			categoryName: inCategory[0].categoryName,
			entries: ordered.map((entry, index) => ({ entry, n: index + 1, total: ordered.length }))
		};
	});
}

const isHandOperated = (entry: PlanEntry) =>
	entry.mediaType === 'archive' && entry.recordingId == null;

function entryDuration(entry: PlanEntry, settings: ScreeningSettings): DurationRule {
	if (isHandOperated(entry)) return { rule: 'manual' };
	if (entry.mediaType === 'image') return { rule: 'fixed', ms: settings.stillMs };
	return { rule: 'media' };
}

function entryItems(
	{ entry, n, total }: PlannedEntry,
	settings: ScreeningSettings
): ScreeningItem[] {
	const { title, author, categoryName } = entry;
	return [
		{
			kind: 'entry-card',
			entryId: entry.id,
			title,
			author,
			categoryName,
			n,
			total,
			duration: { rule: 'fixed', ms: settings.entryCardMs }
		},
		{
			kind: 'entry',
			entryId: entry.id,
			title,
			author,
			categoryName,
			n,
			total,
			mediaType: entry.mediaType,
			mediaId: entry.mediaId,
			previewId: entry.previewId,
			recordingId: entry.recordingId,
			duration: entryDuration(entry, settings)
		}
	];
}

export function buildScreeningPlan(
	settings: ScreeningSettings,
	entries: PlanEntry[]
): ScreeningItem[] {
	const groups = groupByCategory(settings, entries);
	const categoryCount = groups.length;
	const categoryCard = (
		group: CategoryGroup,
		categoryIndex: number,
		entryCount: number,
		repeat: boolean
	): CategoryCardItem => ({
		kind: 'category-card',
		eventCategoryId: group.eventCategoryId,
		categoryName: group.categoryName,
		categoryIndex,
		categoryCount,
		entryCount,
		repeat,
		duration: { rule: 'fixed', ms: settings.categoryCardMs }
	});

	const main: ScreeningItem[] = [];
	const handOperated: ScreeningItem[] = [];
	groups.forEach((group, index) => {
		const playable = group.entries.filter((planned) => !isHandOperated(planned.entry));
		const manual = group.entries.filter((planned) => isHandOperated(planned.entry));
		if (playable.length > 0) {
			main.push(
				categoryCard(group, index + 1, group.entries.length, false),
				...playable.flatMap((planned) => entryItems(planned, settings))
			);
		}
		if (manual.length > 0) {
			handOperated.push(
				categoryCard(group, index + 1, group.entries.length, playable.length > 0),
				...manual.flatMap((planned) => entryItems(planned, settings))
			);
		}
	});

	return [
		{ kind: 'pre-show', duration: { rule: 'held' } },
		{ kind: 'title', duration: { rule: 'fixed', ms: settings.categoryCardMs } },
		...main,
		...(handOperated.length > 0
			? [{ kind: 'hand-operated-end', duration: { rule: 'manual' } } as const, ...handOperated]
			: []),
		{ kind: 'outro', duration: { rule: 'held' } }
	];
}
