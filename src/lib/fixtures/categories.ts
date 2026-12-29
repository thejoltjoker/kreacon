import type { Category } from '#lib/server/db/schema/category';

const timestamps = {
	createdAt: new Date('2025-01-10T09:00:00Z'),
	updatedAt: new Date('2025-01-10T09:00:00Z')
};

export const categoryFixture: Category = {
	id: 1,
	name: 'Pixel Art',
	slug: 'pixel-art',
	description: 'Hand-crafted artwork built one pixel at a time.',
	mediaType: 'image',
	...timestamps
};

export const categoryFixtures: Category[] = [
	categoryFixture,
	{
		...categoryFixture,
		id: 2,
		name: 'Short Film',
		slug: 'short-film',
		description: 'Moving pictures up to five minutes long.',
		mediaType: 'video'
	},
	{
		...categoryFixture,
		id: 3,
		name: 'Chiptune',
		slug: 'chiptune',
		description: 'Music made with retro sound chips.',
		mediaType: 'audio'
	}
];
