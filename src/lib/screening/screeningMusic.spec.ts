import { describe, expect, it } from 'vitest';
import type { MediaType } from '#lib/types/mediaTypes';
import type { ScreeningItem } from './buildScreeningPlan';
import { fadeStep, musicShouldPlay, nextTrackIndex } from './screeningMusic';

const held = { rule: 'held' } as const;
const fixed = { rule: 'fixed', ms: 1000 } as const;

function category(name: string, mediaType: MediaType): ScreeningItem[] {
	const common = {
		entryId: `${name}-1`,
		title: 't',
		author: 'a',
		categoryName: name,
		n: 1,
		total: 1
	};
	return [
		{
			kind: 'category-card',
			eventCategoryId: 1,
			categoryName: name,
			categoryIndex: 0,
			categoryCount: 1,
			entryCount: 1,
			repeat: false,
			duration: fixed
		},
		{ kind: 'entry-card', ...common, duration: fixed },
		{
			kind: 'entry',
			...common,
			mediaType,
			mediaId: 'm',
			previewId: null,
			recordingId: null,
			duration: mediaType === 'image' ? fixed : { rule: 'media' }
		}
	];
}

const plan: ScreeningItem[] = [
	{ kind: 'pre-show', duration: held },
	{ kind: 'title', duration: fixed },
	...category('stills', 'image'),
	...category('videos', 'video'),
	...category('tunes', 'audio'),
	...category('demos', 'archive'),
	{ kind: 'hand-operated-end', duration: { rule: 'manual' } },
	{ kind: 'outro', duration: held }
];

const at = (kind: string, nth = 0) =>
	plan.findIndex(
		(item, i) =>
			item.kind === kind && plan.slice(0, i).filter((p) => p.kind === kind).length === nth
	);

describe('musicShouldPlay', () => {
	it('plays under the pre-show and the title', () => {
		expect(musicShouldPlay(plan, at('pre-show'))).toBe(true);
		expect(musicShouldPlay(plan, at('title'))).toBe(true);
	});

	it('plays under a still Category: its cards and its stills', () => {
		expect(musicShouldPlay(plan, at('category-card', 0))).toBe(true);
		expect(musicShouldPlay(plan, at('entry-card', 0))).toBe(true);
		expect(musicShouldPlay(plan, at('entry', 0))).toBe(true);
	});

	it.each([1, 2, 3])('is silent for the cards and Entries of non-still Category %i', (nth) => {
		expect(musicShouldPlay(plan, at('category-card', nth))).toBe(false);
		expect(musicShouldPlay(plan, at('entry-card', nth))).toBe(false);
		expect(musicShouldPlay(plan, at('entry', nth))).toBe(false);
	});

	it('is silent at the hand-operated end and the outro', () => {
		expect(musicShouldPlay(plan, at('hand-operated-end'))).toBe(false);
		expect(musicShouldPlay(plan, at('outro'))).toBe(false);
	});

	it('is silent for an index outside the plan', () => {
		expect(musicShouldPlay(plan, 999)).toBe(false);
	});
});

describe('nextTrackIndex', () => {
	it('moves on and loops back to the first track', () => {
		expect(nextTrackIndex(0, 3)).toBe(1);
		expect(nextTrackIndex(2, 3)).toBe(0);
		expect(nextTrackIndex(0, 1)).toBe(0);
	});
});

describe('fadeStep', () => {
	it('moves toward the target by elapsed/fade of full scale', () => {
		expect(fadeStep(0, 1, 250, 1000)).toBeCloseTo(0.25);
		expect(fadeStep(1, 0, 500, 1000)).toBeCloseTo(0.5);
	});

	it('never overshoots the target', () => {
		expect(fadeStep(0.9, 1, 500, 1000)).toBe(1);
		expect(fadeStep(0.1, 0, 500, 1000)).toBe(0);
	});

	it('jumps when the fade time is zero', () => {
		expect(fadeStep(1, 0, 16, 0)).toBe(0);
	});
});
