import type { SelectEvent } from '#lib/server/db/schema/event';
import type { Rule } from '#lib/server/db/schema/rule';
import type { Category } from '#lib/server/db/schema/category';
import type { EventStatus } from '#lib/helpers/eventStatus';
import { categoryFixtures } from './categories';

const DAY = 24 * 60 * 60 * 1000;

const timestamps = {
	createdAt: new Date('2025-01-05T09:00:00Z'),
	updatedAt: new Date('2025-01-05T09:00:00Z')
};

const kreaconEventFixture: SelectEvent = {
	id: 1,
	name: 'Kreacon 2025',
	slug: 'kreacon-2025',
	tagline: 'Make something unforgettable.',
	description:
		'A celebration of digital creativity. Submit your best pixel art, short films and chiptunes, then vote for your favourites.',
	submissionsOpenAt: new Date('2025-03-01T09:00:00Z'),
	submissionsCloseAt: new Date('2025-03-31T21:00:00Z'),
	votingOpenAt: new Date('2025-04-01T09:00:00Z'),
	votingCloseAt: new Date('2025-04-14T21:00:00Z'),
	ticketRequired: true,
	venueNetwork: [],
	resultsPublishedAt: null,
	...timestamps
};

export function eventWithStatus(status: EventStatus): SelectEvent {
	const now = Date.now();
	const offsets: Record<EventStatus, [number, number, number, number]> = {
		scheduled: [7, 14, 15, 21],
		submitting: [-7, 7, 8, 14],
		voting: [-14, -7, -6, 7],
		closed: [-21, -14, -13, -7]
	};
	const [submissionsOpen, submissionsClose, votingOpen, votingClose] = offsets[status];
	return {
		...kreaconEventFixture,
		submissionsOpenAt: new Date(now + submissionsOpen * DAY),
		submissionsCloseAt: new Date(now + submissionsClose * DAY),
		votingOpenAt: new Date(now + votingOpen * DAY),
		votingCloseAt: new Date(now + votingClose * DAY)
	};
}

type EventListItemFixture = SelectEvent & {
	eventCategories: { id: number }[];
	participants: number;
};

export const eventListItemFixture: EventListItemFixture = {
	...eventWithStatus('submitting'),
	eventCategories: categoryFixtures.map(({ id }) => ({ id })),
	participants: 128
};

const eventRuleFixtures: Pick<Rule, 'text'>[] = [
	{ text: 'All work must be created by you.' },
	{ text: 'No generative AI in the final submission.' },
	{ text: 'One entry per category.' }
];

type EventPageFixture = Pick<
	SelectEvent,
	| 'id'
	| 'name'
	| 'tagline'
	| 'description'
	| 'votingOpenAt'
	| 'votingCloseAt'
	| 'submissionsOpenAt'
	| 'submissionsCloseAt'
	| 'ticketRequired'
> & {
	rules: Pick<Rule, 'text'>[];
	participants: number;
	tickets: { id: string }[];
};

export const eventPageFixture: EventPageFixture = {
	id: kreaconEventFixture.id,
	name: kreaconEventFixture.name,
	tagline: kreaconEventFixture.tagline,
	description: kreaconEventFixture.description,
	votingOpenAt: kreaconEventFixture.votingOpenAt,
	votingCloseAt: kreaconEventFixture.votingCloseAt,
	submissionsOpenAt: kreaconEventFixture.submissionsOpenAt,
	submissionsCloseAt: kreaconEventFixture.submissionsCloseAt,
	ticketRequired: kreaconEventFixture.ticketRequired,
	rules: eventRuleFixtures,
	participants: 128,
	tickets: []
};

type EventCategoryFixture = Category & { rules: Rule[] };

export const eventCategoryFixtures: EventCategoryFixture[] = categoryFixtures.map(
	(category, index) => ({
		...category,
		rules: [
			{
				id: index * 10 + 1,
				text: `Keep ${category.name} submissions original.`,
				eventId: null,
				categoryId: category.id,
				...timestamps
			},
			{
				id: index * 10 + 2,
				text: 'Include a short description of your process.',
				eventId: null,
				categoryId: category.id,
				...timestamps
			}
		]
	})
);

export const kreaconEventFixtures: SelectEvent[] = [
	eventWithStatus('submitting'),
	{ ...eventWithStatus('voting'), id: 2, name: 'Kreacon Winter Jam', slug: 'winter-jam' },
	{ ...eventWithStatus('scheduled'), id: 3, name: 'Kreacon Spring', slug: 'spring' },
	{ ...eventWithStatus('closed'), id: 4, name: 'Kreacon 2024', slug: 'kreacon-2024' }
];
