import type { ScreeningItem } from './buildScreeningPlan';

/** Whether the Screening music should be audible while `plan[index]` is on screen. */
export function musicShouldPlay(plan: ScreeningItem[], index: number): boolean {
	const item = plan[index];
	if (item == null) return false;
	switch (item.kind) {
		case 'pre-show':
			return true;
		case 'entry':
			return item.mediaType === 'image';
		case 'title':
		case 'category-card':
		case 'entry-card': {
			const next = plan.slice(index + 1).find((later) => later.kind === 'entry');
			return next?.kind === 'entry' && next.mediaType === 'image';
		}
		default:
			return false;
	}
}

export function nextTrackIndex(current: number, count: number): number {
	return count === 0 ? 0 : (current + 1) % count;
}

/** One linear fade step: full scale (0 to 1) takes `fadeMs`. */
export function fadeStep(current: number, target: number, elapsedMs: number, fadeMs: number) {
	if (fadeMs <= 0) return target;
	const delta = elapsedMs / fadeMs;
	return target > current ? Math.min(target, current + delta) : Math.max(target, current - delta);
}
