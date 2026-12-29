import type { ScreeningItem } from './buildScreeningPlan';

export type PlayerState = { index: number };

export type PlayerAction = 'start' | 'next' | 'item-elapsed' | 'media-ended' | 'media-failed';

export type ItemAdvance = { by: 'none' } | { by: 'timer'; ms: number } | { by: 'media' };

export const initialPlayerState: PlayerState = { index: 0 };

export function itemAdvance(item: ScreeningItem): ItemAdvance {
	switch (item.duration.rule) {
		case 'fixed':
			return { by: 'timer', ms: item.duration.ms };
		case 'media':
			return { by: 'media' };
		default:
			return { by: 'none' };
	}
}

const step = (plan: ScreeningItem[], state: PlayerState): PlayerState => ({
	index: Math.min(state.index + 1, plan.length - 1)
});

export function reducePlayer(
	plan: ScreeningItem[],
	state: PlayerState,
	action: PlayerAction
): PlayerState {
	const item = plan[state.index];
	if (item == null) return state;
	switch (action) {
		case 'start':
			return item.kind === 'pre-show' ? step(plan, state) : state;
		case 'next':
			return step(plan, state);
		case 'item-elapsed':
			return itemAdvance(item).by === 'timer' ? step(plan, state) : state;
		case 'media-ended':
		case 'media-failed':
			return itemAdvance(item).by === 'media' ? step(plan, state) : state;
	}
}
