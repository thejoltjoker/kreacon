import type { ScreeningItem } from './buildScreeningPlan';

type SavedPosition = { index: number; id: string };

/** Identifies an item across plans, so a re-prepared plan can still find the saved one. */
function itemId(item: ScreeningItem) {
	switch (item.kind) {
		case 'entry':
		case 'entry-card':
			return `${item.kind}:${item.entryId}`;
		case 'category-card':
			return `category-card:${item.eventCategoryId}:${item.repeat}`;
		default:
			return item.kind;
	}
}

export function serializePosition(plan: ScreeningItem[], index: number) {
	const item = plan[index];
	return JSON.stringify({ index, id: item == null ? '' : itemId(item) });
}

export function parsePosition(raw: string | null): SavedPosition | null {
	if (raw == null) return null;
	try {
		const value: unknown = JSON.parse(raw);
		if (typeof value !== 'object' || value == null) return null;
		const { index, id } = value as Record<string, unknown>;
		if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return null;
		return typeof id === 'string' ? { index, id } : null;
	} catch {
		return null;
	}
}

function titleOf(item: ScreeningItem) {
	if (item.kind === 'entry' || item.kind === 'entry-card') return item.title;
	if (item.kind === 'category-card') return item.categoryName;
	return null;
}

/** The position to offer after a reload, or null when the show had not started. */
export function decideResume(plan: ScreeningItem[], saved: SavedPosition | null) {
	if (saved == null) return null;
	const atSaved = plan[saved.index];
	const index =
		atSaved != null && itemId(atSaved) === saved.id
			? saved.index
			: plan.findIndex((item) => itemId(item) === saved.id);
	if (index <= 0) return null;
	return { index, title: titleOf(plan[index]) };
}
