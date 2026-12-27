// PROTOTYPE (#279): a short synthetic Screening run, throw away.
import { fixtures as audioFixtures } from '../prototype-screening-audio/fixtures';
import { fixtures, type Fixture } from '../prototype-screening-cards/fixtures';

export type Kind = 'category' | 'entry' | 'inEntry';
export type Item = { kind: Kind; entry: Fixture };
export type Timing = 'short' | '2026';

const pick = (key: string) => fixtures.find((f) => f.key === key)!;

const groups: { category: string; entries: Fixture[] }[] = [
	{ category: 'Freestyle Graphics', entries: [pick('normal'), pick('long'), pick('bright')] },
	{ category: 'Stop Motion', entries: [pick('wide')] },
	{ category: 'Prerendered Music', entries: [audioFixtures[0]] },
	{ category: 'Interactive', entries: [pick('missing')] }
];

export const sequence: Item[] = groups.flatMap((g, gi) => {
	const entries = g.entries.map((e, i) => ({
		...e,
		category: g.category,
		categoryIndex: gi + 1,
		categoryCount: groups.length,
		entryIndex: i + 1,
		entryCount: g.entries.length
	}));
	return [
		{ kind: 'category' as const, entry: entries[0] },
		...entries.flatMap((entry) => [
			{ kind: 'entry' as const, entry },
			{ kind: 'inEntry' as const, entry }
		])
	];
});

/** Item length in ms. Archive Entries hold until Next (decided in #281). */
export function duration(item: Item, timing: Timing) {
	const long = timing === '2026';
	if (item.kind === 'category') return long ? 5000 : 4000;
	if (item.kind === 'entry') return long ? 5000 : 4500;
	if (item.entry.type === 'archive') return Infinity;
	if (item.entry.type === 'image') return long ? 15000 : 6000;
	return long ? 15000 : 8000;
}

export const words = (text: string) => text.split(/\s+/).filter(Boolean);

/** Deterministic 0..1 noise so paused frames don't flicker. */
export const hash = (n: number) => ((Math.imul(n + 1, 2654435761) >>> 0) % 10007) / 10007;
