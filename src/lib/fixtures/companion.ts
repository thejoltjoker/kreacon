import type { CompanionEntry } from '#lib/live/companion';
import {
	screeningLandscapeFixture,
	screeningPortraitFixture,
	screeningWideFixture
} from './screeningCards';

const companionEntryFixtures: CompanionEntry[] = [
	{
		id: 'DragonflyWind',
		title: 'Digital eye movement',
		author: 'DragonflyWind',
		categoryName: 'Freestyle Graphics',
		previewUrl: screeningLandscapeFixture
	},
	{
		id: 'ProudJealousOyster',
		title: 'The Unbearable Lightness of Being a Pixel in a World of Vectors',
		author: 'xXx_SuperLongUsername_Demoscener_1987xXx',
		categoryName: 'Freestyle Graphics',
		previewUrl: screeningPortraitFixture
	},
	{
		id: 'QuietLoudHeron',
		title: 'Night drive',
		author: 'QuietLoudHeron',
		categoryName: 'Prerendered Music',
		previewUrl: screeningWideFixture
	}
];

export const companionViewerFixture = {
	signedIn: true,
	verified: true,
	voteTicket: 'allowed' as const,
	votingOpen: true
};

export const companionViewProps = {
	eventName: 'Beacon 2026',
	status: 'live' as const,
	entries: companionEntryFixtures,
	categoryTotal: 5,
	viewer: companionViewerFixture,
	votedEntryIds: ['DragonflyWind'],
	reactions: { DragonflyWind: '🔥', ProudJealousOyster: '🦄' },
	closesLabel: 'Sunday 12:00',
	returnTo: '/events/beacon-2026/live',
	onvote: () => {},
	onreact: () => {},
	onAddTicket: () => {}
};
