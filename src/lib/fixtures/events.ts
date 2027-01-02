import type { SelectEvent } from '#lib/server/db/schema/event';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const daysFromNow = (days: number) => new Date(now + days * DAY);

const timestamps = {
	createdAt: new Date('2025-01-10T09:00:00Z'),
	updatedAt: new Date('2025-01-10T09:00:00Z')
};

export const eventFixture: SelectEvent = {
	id: 1,
	name: 'Spring Jam',
	slug: 'spring-jam',
	tagline: 'Make something small and wonderful.',
	description: 'A friendly competition for pixel art, short films and chiptune.',
	submissionsOpenAt: daysFromNow(-10),
	submissionsCloseAt: daysFromNow(10),
	votingOpenAt: daysFromNow(11),
	votingCloseAt: daysFromNow(20),
	ticketRequired: true,
	venueNetwork: [],
	resultsPublishedAt: null,
	...timestamps
};

export const votingEventFixture: SelectEvent = {
	...eventFixture,
	id: 2,
	name: 'Winter Showcase',
	slug: 'winter-showcase',
	submissionsOpenAt: daysFromNow(-30),
	submissionsCloseAt: daysFromNow(-10),
	votingOpenAt: daysFromNow(-9),
	votingCloseAt: daysFromNow(5)
};

const scheduledEventFixture: SelectEvent = {
	...eventFixture,
	id: 3,
	name: 'Summer Splash',
	slug: 'summer-splash',
	submissionsOpenAt: daysFromNow(30),
	submissionsCloseAt: daysFromNow(50),
	votingOpenAt: daysFromNow(51),
	votingCloseAt: daysFromNow(60)
};

const closedEventFixture: SelectEvent = {
	...eventFixture,
	id: 4,
	name: 'Autumn Archive',
	slug: 'autumn-archive',
	submissionsOpenAt: daysFromNow(-60),
	submissionsCloseAt: daysFromNow(-40),
	votingOpenAt: daysFromNow(-39),
	votingCloseAt: daysFromNow(-30)
};

const eventFixtures: SelectEvent[] = [
	eventFixture,
	votingEventFixture,
	scheduledEventFixture,
	closedEventFixture
];

export const eventWithCategoriesFixtures = eventFixtures.map((event) => ({
	...event,
	eventCategories: [{ categoryId: 1 }, { categoryId: 2 }, { categoryId: 3 }]
}));
