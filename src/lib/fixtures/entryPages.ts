import type { Entry } from '#lib/server/db/schema/entry';
import type { SelectFile } from '#lib/server/db/schema/file';
import type { Category } from '#lib/server/db/schema/category';
import type { SelectReaction } from '#lib/server/db/schema/reaction';
import type { Vote } from '#lib/server/db/schema/vote';
import { categoryFixture } from './categories';
import { userFixture } from './users';

type DetailUser = { username: string; avatar: { url: string } | null };

const DAY = 24 * 60 * 60 * 1000;

const placeholderImage = (fill: string, label: string) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640"><rect width="640" height="640" fill="${fill}"/><text x="320" y="330" font-size="48" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`
	)}`;

const timestamps = {
	createdAt: new Date('2025-03-10T12:00:00Z'),
	updatedAt: new Date('2025-03-10T12:00:00Z')
};

const entryMediaFixture: SelectFile = {
	id: '10000000-0000-4000-8000-000000000001',
	type: 'image/png',
	url: placeholderImage('#5b3fd0', 'Entry media'),
	name: 'sunset-city.png',
	size: 482_113,
	checksum: null,
	metadata: null,
	...timestamps
};

const entryPreviewFixture: SelectFile = {
	...entryMediaFixture,
	id: '10000000-0000-4000-8000-000000000002',
	url: placeholderImage('#d0603f', 'Preview'),
	name: 'sunset-city-preview.png'
};

const entryAuthorFixture: DetailUser = {
	username: userFixture.username,
	avatar: { url: placeholderImage('#3fa0d0', 'PP') }
};

const sunsetEntryFixture: Entry = {
	id: 'entry00001',
	userId: userFixture.id,
	categoryId: categoryFixture.id,
	eventId: 1,
	ticketId: 'ticket0001',
	status: 'published',
	title: 'Sunset City',
	description: 'A 64x64 skyline drawn over one very long weekend.',
	views: 342,
	license: 'cc-by',
	mediaId: entryMediaFixture.id,
	thumbnailId: null,
	previewId: entryPreviewFixture.id,
	proofId: null,
	recordingId: null,
	...timestamps
};

export const entryReactionFixtures: (SelectReaction & { user: DetailUser })[] = [
	{
		value: '🔥',
		userId: '00000000-0000-4000-8000-000000000011',
		entryId: sunsetEntryFixture.id,
		user: { username: 'chiptuner', avatar: { url: placeholderImage('#3fd07b', 'CT') } },
		createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
		updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
	},
	{
		value: '😍',
		userId: '00000000-0000-4000-8000-000000000012',
		entryId: sunsetEntryFixture.id,
		user: { username: 'filmfan', avatar: null },
		createdAt: new Date(Date.now() - 3 * DAY),
		updatedAt: new Date(Date.now() - 3 * DAY)
	},
	{
		value: '👏',
		userId: '00000000-0000-4000-8000-000000000013',
		entryId: sunsetEntryFixture.id,
		user: { username: 'pixelpilot', avatar: entryAuthorFixture.avatar },
		createdAt: new Date(Date.now() - 20 * DAY),
		updatedAt: new Date(Date.now() - 20 * DAY)
	}
];

export const entryVoteFixture: Vote = {
	entryId: sunsetEntryFixture.id,
	userId: '00000000-0000-4000-8000-000000000011',
	...timestamps
};

type EntryDetailFixture = Pick<
	Entry,
	| 'id'
	| 'userId'
	| 'eventId'
	| 'title'
	| 'views'
	| 'createdAt'
	| 'status'
	| 'license'
	| 'description'
> & {
	media: Pick<SelectFile, 'url' | 'type' | 'name'>;
	category: Pick<Category, 'id' | 'name'>;
	event: {
		id: number;
		name: string;
		votingOpenAt: Date;
		votingCloseAt: Date;
		resultsPublishedAt: Date | null;
		ticketRequired: boolean;
	};
	preview: Pick<SelectFile, 'url'>;
	recording: Pick<SelectFile, 'url'> | null;
	user: DetailUser;
	reactions: (Pick<SelectReaction, 'userId' | 'value' | 'createdAt'> & { user: DetailUser })[];
	votes: Vote[];
};

export const entryDetailFixture: EntryDetailFixture = {
	id: sunsetEntryFixture.id,
	userId: sunsetEntryFixture.userId,
	eventId: sunsetEntryFixture.eventId,
	title: sunsetEntryFixture.title,
	views: sunsetEntryFixture.views,
	createdAt: new Date(Date.now() - 2 * DAY),
	status: sunsetEntryFixture.status,
	license: sunsetEntryFixture.license,
	description: sunsetEntryFixture.description,
	media: { url: entryMediaFixture.url, type: entryMediaFixture.type, name: entryMediaFixture.name },
	category: { id: categoryFixture.id, name: categoryFixture.name },
	event: {
		id: 1,
		name: 'Kreacon 2025',
		votingOpenAt: new Date(Date.now() - DAY),
		votingCloseAt: new Date(Date.now() + 7 * DAY),
		resultsPublishedAt: null,
		ticketRequired: true
	},
	preview: { url: entryPreviewFixture.url },
	recording: null,
	user: entryAuthorFixture,
	reactions: entryReactionFixtures,
	votes: []
};
