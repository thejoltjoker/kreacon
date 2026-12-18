// PROTOTYPE: throwaway stub data. Delete with the prototype.
export type StubEntry = {
	id: string;
	title: string;
	creator: string;
	rank: number;
	votes: number;
	reactions: number;
	hue: number;
};
export type StubCategory = { name: string; entries: StubEntry[] };

const mk = (
	cat: string,
	rows: [string, string, number, number][]
): { name: string; entries: StubEntry[] } => {
	let rank = 0;
	let prev = '';
	const entries = rows.map(([title, creator, votes, reactions], i) => {
		const key = `${votes}-${reactions}`;
		if (key !== prev) rank = i + 1;
		prev = key;
		return {
			id: `${cat}-${i}`,
			title,
			creator,
			rank,
			votes,
			reactions,
			hue: (i * 47 + cat.length * 31) % 360
		};
	});
	return { name: cat, entries };
};

export const stubCategories: StubCategory[] = [
	mk('Wild', [
		['Neon Tundra', 'vexel', 142, 31],
		['Fractal Bloom', 'moth', 120, 22],
		['Cassette Sunrise', 'pixelpunk', 120, 22],
		['4k of Doom', 'tiny', 98, 40],
		['Plasma Cat', 'nyan', 61, 5]
	]),
	mk('Music', [
		['Midnight Arp', 'sidwave', 133, 18],
		['Tape Hiss Lullaby', 'lofi_lars', 110, 12],
		['Chiptune Hymn', 'bitbard', 87, 9]
	]),
	mk('Graphics', [
		['Rainy Neon Alley', 'pixelpunk', 128, 25],
		['Ocean Glass', 'moth', 90, 11],
		['Dither Dreams', 'vexel', 75, 14],
		['Sunset 64', 'tiny', 40, 3]
	])
];

export const stubFavorite = {
	entry: stubCategories[0].entries[0],
	category: 'Wild'
};
