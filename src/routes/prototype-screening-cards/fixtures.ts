// PROTOTYPE (#272): synthetic fixtures, throw away.
export type Card = 'category' | 'entry' | 'inEntry';

export type Fixture = {
	key: string;
	label: string;
	id: string;
	title: string;
	author: string;
	category: string;
	categoryIndex: number;
	categoryCount: number;
	entryIndex: number;
	entryCount: number;
	type: 'image' | 'video' | 'audio' | 'archive';
	media?: string;
	preview?: string;
	pixelated?: boolean;
};

const base = '/prototype-screening';

export const categories = [
	'Freestyle Photo',
	'Freestyle Graphics',
	'GenAI Graphics',
	'Oldschool Graphics',
	'Prerendered Music',
	'Tracked Music',
	'Stop Motion',
	'Interactive'
];

export const fixtures: Fixture[] = [
	{
		key: 'normal',
		label: 'Typical',
		id: 'DragonflyWind',
		title: 'Digital eye movement',
		author: 'DragonflyWind',
		category: 'Freestyle Graphics',
		categoryIndex: 2,
		categoryCount: 8,
		entryIndex: 1,
		entryCount: 6,
		type: 'image',
		media: `${base}/landscape.jpg`,
		preview: `${base}/landscape.jpg`
	},
	{
		key: 'long',
		label: 'Long title, author, Category',
		id: 'ProudJealousOyster',
		title:
			'The Unbearable Lightness of Being a Pixel in a World of Vectors, Part II: Revenge of the Dithering',
		author: 'xXx_SuperLongUsername_Demoscener_1987xXx',
		category: 'Generative AI Photography & Illustration',
		categoryIndex: 3,
		categoryCount: 8,
		entryIndex: 4,
		entryCount: 11,
		type: 'image',
		media: `${base}/landscape.jpg`,
		preview: `${base}/landscape.jpg`
	},
	{
		key: 'portrait',
		label: 'Portrait image',
		id: 'SuburbanBlueAardvark',
		title: 'Lights of the City',
		author: 'thejoltjoker',
		category: 'Freestyle Photo',
		categoryIndex: 1,
		categoryCount: 8,
		entryIndex: 3,
		entryCount: 5,
		type: 'image',
		media: `${base}/portrait.jpg`,
		preview: `${base}/portrait.jpg`
	},
	{
		key: 'wide',
		label: 'Very wide video (3:1)',
		id: 'CrowdedJuicyPangolin',
		title: 'Horizon Line',
		author: 'Ankster',
		category: 'Stop Motion',
		categoryIndex: 7,
		categoryCount: 8,
		entryIndex: 2,
		entryCount: 3,
		type: 'video',
		media: `${base}/ultrawide.mp4`,
		preview: `${base}/ultrawide-preview.jpg`
	},
	{
		key: 'pixel',
		label: 'Tiny pixel art',
		id: 'TenderRoyalFlamingo',
		title: 'Rule 110',
		author: 'popeafsweden',
		category: 'Oldschool Graphics',
		categoryIndex: 4,
		categoryCount: 8,
		entryIndex: 1,
		entryCount: 4,
		type: 'image',
		media: `${base}/pixel.png`,
		preview: `${base}/pixel.png`,
		pixelated: true
	},
	{
		key: 'bright',
		label: 'Bright, white image',
		id: 'ConfusedGrumpyMoth',
		title: 'Fishtown',
		author: 'Ankster',
		category: 'GenAI Graphics',
		categoryIndex: 3,
		categoryCount: 8,
		entryIndex: 6,
		entryCount: 11,
		type: 'image',
		media: `${base}/bright.png`,
		preview: `${base}/bright.png`
	},
	{
		key: 'audio',
		label: 'Audio-only (generic preview)',
		id: 'ModernAgileOtter',
		title: 'Chiptune for a Rainy Tuesday',
		author: 'HN1',
		category: 'Tracked Music',
		categoryIndex: 6,
		categoryCount: 8,
		entryIndex: 2,
		entryCount: 9,
		type: 'audio'
	},
	{
		key: 'missing',
		label: 'No usable image',
		id: 'BrokenQuietHeron',
		title: 'Beacon Bus',
		author: 'popeafsweden',
		category: 'Interactive',
		categoryIndex: 8,
		categoryCount: 8,
		entryIndex: 1,
		entryCount: 2,
		type: 'archive',
		preview: `${base}/does-not-exist.png`
	}
];
