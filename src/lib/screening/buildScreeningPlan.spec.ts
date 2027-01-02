import { describe, expect, it } from 'vitest';
import {
	buildScreeningPlan,
	type PlanEntry,
	type ScreeningItem,
	type ScreeningSettings
} from './buildScreeningPlan';

const settings = (overrides: Partial<ScreeningSettings> = {}): ScreeningSettings => ({
	categoryOrder: [1, 2],
	seed: 1,
	locked: false,
	frozenEntryOrder: [],
	categoryCardMs: 5000,
	entryCardMs: 4000,
	stillMs: 15000,
	...overrides
});

const entry = (id: string, overrides: Partial<PlanEntry> = {}): PlanEntry => ({
	id,
	title: `Title ${id}`,
	author: `author-${id}`,
	eventCategoryId: 1,
	categoryName: 'Demo',
	mediaType: 'image',
	mediaId: `media-${id}`,
	previewId: `preview-${id}`,
	recordingId: null,
	status: 'published',
	ticketStatus: 'active',
	...overrides
});

const kinds = (items: ScreeningItem[]) => items.map((item) => item.kind);
const entryIds = (items: ScreeningItem[]) =>
	items.flatMap((item) => (item.kind === 'entry' ? [item.entryId] : []));

describe('buildScreeningPlan', () => {
	describe('skeleton', () => {
		it('frames the show with pre-show, title and outro, even without Entries', () => {
			expect(kinds(buildScreeningPlan(settings(), []))).toEqual(['pre-show', 'title', 'outro']);
		});

		it('plays a Category card, then an entry card and the Entry for each Entry', () => {
			const plan = buildScreeningPlan(settings(), [entry('a')]);
			expect(kinds(plan)).toEqual([
				'pre-show',
				'title',
				'category-card',
				'entry-card',
				'entry',
				'outro'
			]);
		});

		it('carries what the cards need on each item', () => {
			const plan = buildScreeningPlan(settings(), [entry('a'), entry('b')]);
			const cards = plan.filter((item) => item.kind === 'entry-card');
			expect(cards).toHaveLength(2);
			expect(cards.map((card) => [card.n, card.total])).toEqual([
				[1, 2],
				[2, 2]
			]);
			expect(cards[0]).toMatchObject({
				title: expect.stringContaining('Title'),
				author: expect.stringContaining('author-'),
				categoryName: 'Demo'
			});
			const categoryCard = plan.find((item) => item.kind === 'category-card');
			expect(categoryCard).toMatchObject({
				categoryName: 'Demo',
				categoryIndex: 1,
				categoryCount: 1,
				entryCount: 2
			});
		});
	});

	describe('Category order', () => {
		const entries = [
			entry('a', { eventCategoryId: 1, categoryName: 'One' }),
			entry('b', { eventCategoryId: 2, categoryName: 'Two' })
		];
		const categoryNames = (plan: ScreeningItem[]) =>
			plan.flatMap((item) => (item.kind === 'category-card' ? [item.categoryName] : []));

		it('follows the Screening Category order', () => {
			expect(
				categoryNames(buildScreeningPlan(settings({ categoryOrder: [2, 1] }), entries))
			).toEqual(['Two', 'One']);
			expect(
				categoryNames(buildScreeningPlan(settings({ categoryOrder: [1, 2] }), entries))
			).toEqual(['One', 'Two']);
		});

		it('skips Categories without Entries and ignores unknown ids in the order', () => {
			const plan = buildScreeningPlan(settings({ categoryOrder: [9, 2, 1] }), [entries[0]]);
			expect(categoryNames(plan)).toEqual(['One']);
		});

		it('appends Categories missing from the order by Event Category id', () => {
			const plan = buildScreeningPlan(settings({ categoryOrder: [2] }), entries);
			expect(categoryNames(plan)).toEqual(['Two', 'One']);
		});

		it('numbers the Categories that are shown', () => {
			const plan = buildScreeningPlan(settings({ categoryOrder: [1, 2, 3] }), [entries[1]]);
			expect(plan.find((item) => item.kind === 'category-card')).toMatchObject({
				categoryIndex: 1,
				categoryCount: 1
			});
		});
	});

	describe('which Entries play', () => {
		it('leaves out drafts and Entries whose Ticket is revoked', () => {
			const plan = buildScreeningPlan(settings(), [
				entry('a'),
				entry('draft', { status: 'draft' }),
				entry('revoked', { ticketStatus: 'revoked' }),
				entry('b')
			]);
			expect(entryIds(plan).sort()).toEqual(['a', 'b']);
		});

		it('skips a Category whose only Entries are hidden', () => {
			const plan = buildScreeningPlan(settings(), [entry('x', { ticketStatus: 'revoked' })]);
			expect(kinds(plan)).toEqual(['pre-show', 'title', 'outro']);
		});
	});

	describe('seeded shuffle', () => {
		const many = Array.from({ length: 12 }, (_, index) => entry(`e${index}`));
		const order = (seed: number, input = many) =>
			entryIds(buildScreeningPlan(settings({ seed }), input));

		it('is stable for the same seed, whatever order the Entries arrive in', () => {
			expect(order(7)).toEqual(order(7));
			expect(order(7, [...many].reverse())).toEqual(order(7));
		});

		it('changes when the seed is re-rolled', () => {
			const orders = new Set([1, 2, 3, 4, 5].map((seed) => order(seed).join()));
			expect(orders.size).toBeGreaterThan(1);
		});

		it('keeps every Entry exactly once', () => {
			expect(order(3).sort()).toEqual(many.map((e) => e.id).sort());
		});

		it('does not reshuffle a Category when another Category gains an Entry', () => {
			const inOne = (input: PlanEntry[]) =>
				entryIds(buildScreeningPlan(settings({ seed: 5 }), input)).filter((id) =>
					id.startsWith('e')
				);
			const other = entry('z', { eventCategoryId: 2, categoryName: 'Two' });
			expect(inOne([...many, other])).toEqual(inOne(many));
		});
	});

	describe('Lock', () => {
		const locked = (frozen: string[]) =>
			settings({ locked: true, frozenEntryOrder: frozen, seed: 99 });

		it('plays the frozen order instead of the seeded shuffle', () => {
			const plan = buildScreeningPlan(locked(['c', 'a', 'b']), [
				entry('a'),
				entry('b'),
				entry('c')
			]);
			expect(entryIds(plan)).toEqual(['c', 'a', 'b']);
		});

		it('puts a late-published Entry at the end of its Category', () => {
			const plan = buildScreeningPlan(locked(['b', 'a']), [
				entry('a'),
				entry('b'),
				entry('late'),
				entry('other', { eventCategoryId: 2, categoryName: 'Two' })
			]);
			expect(entryIds(plan)).toEqual(['b', 'a', 'late', 'other']);
		});

		it('drops a hidden Entry from the frozen order', () => {
			const plan = buildScreeningPlan(locked(['b', 'a', 'c']), [
				entry('a'),
				entry('b', { ticketStatus: 'revoked' }),
				entry('c')
			]);
			expect(entryIds(plan)).toEqual(['a', 'c']);
			const cards = plan.filter((item) => item.kind === 'entry-card');
			expect(cards.map((card) => [card.n, card.total])).toEqual([
				[1, 2],
				[2, 2]
			]);
		});
	});

	describe('duration rules', () => {
		const rules = (plan: ScreeningItem[]) =>
			Object.fromEntries(plan.map((item) => [item.kind, item.duration]));

		it('holds the pre-show and outro, and times the cards', () => {
			const plan = buildScreeningPlan(settings(), [entry('a')]);
			expect(rules(plan)).toMatchObject({
				'pre-show': { rule: 'held' },
				title: { rule: 'fixed', ms: 5000 },
				'category-card': { rule: 'fixed', ms: 5000 },
				'entry-card': { rule: 'fixed', ms: 4000 },
				outro: { rule: 'held' }
			});
		});

		it.each([
			['image', 'fixed'],
			['video', 'media'],
			['audio', 'media']
		] as const)('plays a %s Entry by the %s rule', (mediaType, rule) => {
			const plan = buildScreeningPlan(settings(), [entry('a', { mediaType })]);
			const item = plan.find((i) => i.kind === 'entry');
			expect(item?.duration.rule).toBe(rule);
			if (rule === 'fixed') expect(item?.duration).toEqual({ rule: 'fixed', ms: 15000 });
		});

		it('carries media kind and file ids on the Entry', () => {
			const plan = buildScreeningPlan(settings(), [
				entry('a', { mediaType: 'audio', previewId: null })
			]);
			expect(plan.find((i) => i.kind === 'entry')).toMatchObject({
				entryId: 'a',
				mediaType: 'audio',
				mediaId: 'media-a',
				previewId: null,
				recordingId: null
			});
		});
	});

	describe('hand-operated end', () => {
		const archive = (id: string, overrides: Partial<PlanEntry> = {}) =>
			entry(id, { mediaType: 'archive', ...overrides });

		it('plays an archive Entry with a Recording in its Category, by the media rule', () => {
			const plan = buildScreeningPlan(settings(), [archive('a', { recordingId: 'rec-a' })]);
			expect(kinds(plan)).not.toContain('hand-operated-end');
			expect(plan.find((i) => i.kind === 'entry')).toMatchObject({
				recordingId: 'rec-a',
				duration: { rule: 'media' }
			});
		});

		it('moves archive Entries without a Recording after the last Category, grouped by Category under a repeated card', () => {
			const plan = buildScreeningPlan(settings({ categoryOrder: [2, 1] }), [
				entry('img1', { eventCategoryId: 1, categoryName: 'One' }),
				archive('arc1', { eventCategoryId: 1, categoryName: 'One' }),
				archive('arc2', { eventCategoryId: 2, categoryName: 'Two' }),
				archive('arc3', { eventCategoryId: 1, categoryName: 'One' })
			]);
			expect(
				plan.map((item) =>
					item.kind === 'entry'
						? `entry:${item.entryId}`
						: item.kind === 'category-card'
							? `card:${item.categoryName}`
							: item.kind
				)
			).toEqual([
				'pre-show',
				'title',
				'card:One',
				'entry-card',
				'entry:img1',
				'hand-operated-end',
				'card:Two',
				'entry-card',
				'entry:arc2',
				'card:One',
				'entry-card',
				expect.stringMatching(/^entry:arc[13]$/),
				'entry-card',
				expect.stringMatching(/^entry:arc[13]$/),
				'outro'
			]);
		});

		it('hands the Entries over to the operator: they hold until Next', () => {
			const plan = buildScreeningPlan(settings(), [archive('a')]);
			expect(plan.find((i) => i.kind === 'entry')?.duration).toEqual({ rule: 'manual' });
			expect(plan.find((i) => i.kind === 'hand-operated-end')?.duration).toEqual({
				rule: 'manual'
			});
		});

		it('skips a Category whose Entries are all hand-operated in the main part', () => {
			const plan = buildScreeningPlan(settings(), [archive('a')]);
			expect(kinds(plan)).toEqual([
				'pre-show',
				'title',
				'hand-operated-end',
				'category-card',
				'entry-card',
				'entry',
				'outro'
			]);
		});

		it('keeps n / N counted over the whole Category', () => {
			const plan = buildScreeningPlan(settings(), [entry('a'), archive('b')]);
			const cards = plan.filter((i) => i.kind === 'entry-card');
			expect(cards.map((c) => [c.entryId, c.total])).toEqual([
				['a', 2],
				['b', 2]
			]);
			expect(cards.map((c) => c.n).sort()).toEqual([1, 2]);
		});
	});
});
