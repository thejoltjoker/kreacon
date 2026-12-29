import type { Category } from '#lib/server/db/schema/category';
import type { Entry } from '#lib/server/db/schema/entry';
import type { SelectFile } from '#lib/server/db/schema/file';
import type { PublicUser } from '#lib/server/db/schema/user';
import type { TicketStatus } from '#lib/types/ticketStatus';
import { categoryFixtures } from './categories';

const svgDataUri = (fill: string, label: string) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${fill}"/><text x="200" y="210" font-size="32" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`
	)}`;

const timestamps = {
	createdAt: new Date('2025-02-01T12:00:00Z'),
	updatedAt: new Date('2025-02-01T12:00:00Z')
};

type EntryGridEntry = Entry & {
	category: Pick<Category, 'name' | 'mediaType'>;
	preview: Pick<SelectFile, 'url'>;
	user: PublicUser;
	ticket?: { status: TicketStatus } | null;
};

const publicUserFixture: PublicUser = {
	username: 'pixelpilot',
	avatar: { url: svgDataUri('#4f46e5', 'PP') }
};

export const entryFixture: EntryGridEntry = {
	id: 'entry-0001',
	userId: '00000000-0000-4000-8000-000000000001',
	categoryId: categoryFixtures[0].id,
	eventId: 1,
	ticketId: 'ticket-0001',
	status: 'published',
	title: 'Sunrise over the Pixel Hills',
	description: 'A 64x64 landscape drawn over one weekend.',
	views: 128,
	license: 'cc-by',
	mediaId: '00000000-0000-4000-8000-0000000000a1',
	thumbnailId: null,
	previewId: '00000000-0000-4000-8000-0000000000a2',
	proofId: null,
	recordingId: null,
	category: { name: categoryFixtures[0].name, mediaType: categoryFixtures[0].mediaType },
	preview: { url: svgDataUri('#0ea5e9', 'Preview') },
	user: publicUserFixture,
	ticket: { status: 'active' },
	...timestamps
};

export const entryFixtures: EntryGridEntry[] = [
	entryFixture,
	{
		...entryFixture,
		id: 'entry-0002',
		title: 'Night Train',
		category: { name: categoryFixtures[1].name, mediaType: categoryFixtures[1].mediaType },
		preview: { url: svgDataUri('#7c3aed', 'Video') }
	},
	{
		...entryFixture,
		id: 'entry-0003',
		title: 'Bit Crusher Lullaby',
		category: { name: categoryFixtures[2].name, mediaType: categoryFixtures[2].mediaType },
		preview: { url: svgDataUri('#db2777', 'Audio') }
	},
	{ ...entryFixture, id: 'entry-0004', title: 'Work in progress', status: 'draft' },
	{ ...entryFixture, id: 'entry-0005', title: 'Awaiting review', status: 'pending' },
	{ ...entryFixture, id: 'entry-0006', title: 'Not this time', status: 'rejected' }
];
