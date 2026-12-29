import type { ScreeningItem } from './buildScreeningPlan';
import { reducePlayer, type PlayerState } from './playerMachine';

export const PREVIOUS_RESTART_MS = 3000;

export type OperatorState = PlayerState & {
	paused: boolean;
	blackout: boolean;
	/** Bumped when the current item restarts, so the stage can remount it. */
	epoch: number;
};

export type OperatorCommand =
	| { type: 'toggle-pause' }
	| { type: 'toggle-blackout' }
	| { type: 'next' }
	| { type: 'previous' }
	| { type: 'next-category' }
	| { type: 'previous-category' }
	| { type: 'category'; n: number };

export const initialOperatorState: OperatorState = {
	index: 0,
	paused: false,
	blackout: false,
	epoch: 0
};

type KeyInput = Pick<KeyboardEvent, 'code' | 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'>;

export function keyToCommand(event: KeyInput): OperatorCommand | null {
	if (event.ctrlKey || event.metaKey || event.altKey) return null;
	const digit = /^Digit(\d)$/.exec(event.code);
	if (digit) {
		const base = digit[1] === '0' ? 10 : Number(digit[1]);
		return { type: 'category', n: event.shiftKey ? base + 10 : base };
	}
	switch (event.code) {
		case 'Space':
			return { type: 'toggle-pause' };
		case 'ArrowRight':
		case 'PageDown':
			return { type: event.shiftKey ? 'next-category' : 'next' };
		case 'ArrowLeft':
		case 'PageUp':
			return { type: event.shiftKey ? 'previous-category' : 'previous' };
		case 'KeyB':
		case 'Period':
			return { type: 'toggle-blackout' };
		case 'Enter':
			return { type: 'next' };
		default:
			return null;
	}
}

const isCard = (item: ScreeningItem) => item.kind === 'category-card';

function moveTo(state: OperatorState, index: number): OperatorState {
	return index === state.index ? { ...state, epoch: state.epoch + 1 } : { ...state, index };
}

function nextCategory(plan: ScreeningItem[], state: OperatorState): OperatorState {
	const end = plan.findIndex((item) => item.kind === 'hand-operated-end');
	const outro = plan.length - 1;
	const limit = end === -1 ? outro : end;
	if (state.index >= limit) return state;
	const next = plan.findIndex((item, i) => i > state.index && i < limit && isCard(item));
	return { ...state, index: next === -1 ? limit : next };
}

function previousCategory(plan: ScreeningItem[], state: OperatorState): OperatorState {
	let current = -1;
	for (let i = state.index; i >= 0; i--) {
		if (isCard(plan[i])) {
			current = i;
			break;
		}
	}
	if (current === -1) return state;
	if (current < state.index) return { ...state, index: current };
	for (let i = current - 1; i >= 0; i--) {
		if (isCard(plan[i])) return { ...state, index: i };
	}
	return state;
}

export function reduceOperator(
	plan: ScreeningItem[],
	state: OperatorState,
	command: OperatorCommand,
	elapsedMs: number
): OperatorState {
	const item = plan[state.index];
	if (item == null) return state;
	if (item.kind === 'pre-show') {
		return command.type === 'next' || command.type === 'toggle-pause'
			? { ...state, ...reducePlayer(plan, state, 'start') }
			: state;
	}
	switch (command.type) {
		case 'toggle-pause':
			return { ...state, paused: !state.paused };
		case 'toggle-blackout':
			return { ...state, blackout: !state.blackout };
		case 'next':
			return { ...state, ...reducePlayer(plan, state, 'next') };
		case 'previous':
			if (elapsedMs > PREVIOUS_RESTART_MS) return moveTo(state, state.index);
			return { ...state, index: Math.max(state.index - 1, 1) };
		case 'next-category':
			return nextCategory(plan, state);
		case 'previous-category':
			return previousCategory(plan, state);
		case 'category': {
			const target = plan.findIndex(
				(candidate) => candidate.kind === 'category-card' && candidate.categoryIndex === command.n
			);
			return target === -1 ? state : moveTo(state, target);
		}
	}
}
