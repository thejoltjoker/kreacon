import type { ScreeningItem } from './buildScreeningPlan';

export type OnAirState =
	| { kind: 'off' }
	| { kind: 'pre-show' }
	| { kind: 'category'; name: string; n: number; total: number }
	| { kind: 'entry'; entryId: string }
	| { kind: 'outro' };

export const OFF: OnAirState = { kind: 'off' };

export function onAirFromItem(item: ScreeningItem): OnAirState {
	switch (item.kind) {
		case 'pre-show':
		case 'title':
			return { kind: 'pre-show' };
		case 'category-card':
			return {
				kind: 'category',
				name: item.categoryName,
				n: item.categoryIndex + 1,
				total: item.categoryCount
			};
		case 'entry-card':
		case 'entry':
			return { kind: 'entry', entryId: item.entryId };
		case 'outro':
			return { kind: 'outro' };
		default:
			return OFF;
	}
}

const isPositiveInt = (value: unknown): value is number =>
	typeof value === 'number' && Number.isInteger(value) && value > 0;

const isNonEmptyString = (value: unknown): value is string =>
	typeof value === 'string' && value.length > 0;

export function parseOnAirState(input: unknown): OnAirState | null {
	if (typeof input !== 'object' || input == null) return null;
	const value = input as Record<string, unknown>;
	switch (value.kind) {
		case 'off':
		case 'pre-show':
		case 'outro':
			return { kind: value.kind };
		case 'category':
			return isNonEmptyString(value.name) && isPositiveInt(value.n) && isPositiveInt(value.total)
				? { kind: 'category', name: value.name, n: value.n, total: value.total }
				: null;
		case 'entry':
			return isNonEmptyString(value.entryId) ? { kind: 'entry', entryId: value.entryId } : null;
		default:
			return null;
	}
}
