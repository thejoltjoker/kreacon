// PROTOTYPE (#273): synthetic fixtures, throw away.
import type { Fixture as CardFixture } from '../prototype-screening-cards/fixtures';

export type AudioFixture = CardFixture & { capture?: string };

const base = '/prototype-screening-audio';
const cards = '/prototype-screening';

const shared = {
	categoryIndex: 5,
	categoryCount: 8,
	entryCount: 9,
	type: 'audio' as const,
	media: '/audio/synth_sample.mp3'
};

export const fixtures: AudioFixture[] = [
	{
		...shared,
		key: 'square',
		label: 'Square cover artwork',
		id: 'ModernAgileOtter',
		title: 'Digital Eye Movement',
		author: 'DragonflyWind',
		category: 'Prerendered Music',
		entryIndex: 1,
		preview: `${base}/cover.jpg`
	},
	{
		...shared,
		key: 'portrait',
		label: 'Portrait artwork',
		id: 'SuburbanBlueAardvark',
		title: 'Lights of the City',
		author: 'thejoltjoker',
		category: 'Prerendered Music',
		entryIndex: 2,
		preview: `${cards}/portrait.jpg`
	},
	{
		...shared,
		key: 'pixel',
		label: 'Tiny pixel-art cover',
		id: 'TenderRoyalFlamingo',
		title: 'Rule 110',
		author: 'popeafsweden',
		category: 'Tracked Music',
		entryIndex: 3,
		preview: `${cards}/pixel.png`,
		pixelated: true
	},
	{
		...shared,
		key: 'none',
		label: 'No artwork (generic preview)',
		id: 'BrokenQuietHeron',
		title: 'Chiptune for a Rainy Tuesday, Extended Twelve-Minute Club Mix',
		author: 'HN1',
		category: 'Tracked Music',
		entryIndex: 4
	},
	{
		...shared,
		key: 'capture',
		label: 'Capture video supplied (tracker)',
		id: 'CrowdedJuicyPangolin',
		title: 'Horizon Line',
		author: 'Ankster',
		category: 'Tracked Music',
		entryIndex: 5,
		capture: `${base}/capture.mp4`
	}
];
