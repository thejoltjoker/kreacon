import { eq } from 'drizzle-orm';
import type { TicketOrigin } from '#lib/types/ticketOrigin';
import type { TicketStatus } from '#lib/types/ticketStatus';
import {
	ticketSeedRevokedByUsername,
	ticketSeedStatusFields
} from '#lib/server/tickets/ticketSeedValues';
import { db } from '../../db';
import * as schema from '../../db/schema';
import data from './data/events.json';

const getCategoryId = async (db: db, categoryName: string) => {
	const category = await db.query.categories.findFirst({
		where: eq(schema.categories.name, categoryName)
	});
	if (!category) {
		throw new Error('Unknown category: ' + categoryName);
	}
	return category.id;
};

const getUserId = async (db: db, username: string) => {
	const user = await db.query.users.findFirst({
		where: eq(schema.users.username, username)
	});
	if (!user) {
		throw new Error('Unknown user: ' + username);
	}
	return user.id;
};

async function seedEventTicket(
	db: db,
	eventId: number,
	ticket: { username: string; status?: TicketStatus; revokedBy?: string; origin?: TicketOrigin }
) {
	const userId = await getUserId(db, ticket.username);
	const seedTicket = {
		status: ticket.status,
		revokedBy: ticket.revokedBy
	};
	const revokedByUsername = ticketSeedRevokedByUsername(seedTicket);
	const revokedByUserId =
		seedTicket.status === 'revoked'
			? await getUserId(db, revokedByUsername ?? 'john_doe')
			: undefined;
	await db.insert(schema.tickets).values({
		code: 'TEST-TICKET-CODE',
		userId,
		eventId,
		origin: ticket.origin ?? 'booking',
		...ticketSeedStatusFields(seedTicket, revokedByUserId)
	});
}

export const seed = async (db: db) => {
	await Promise.all(
		data.map(async (event) => {
			const [insertedEvent] = await db
				.insert(schema.events)
				.values({
					...event,
					submissionsOpenAt: new Date(event.submissionsOpenAt),
					submissionsCloseAt: new Date(event.submissionsCloseAt),
					votingOpenAt: new Date(event.votingOpenAt),
					votingCloseAt: new Date(event.votingCloseAt),
					resultsPublishedAt: event.resultsPublishedAt ? new Date(event.resultsPublishedAt) : null
				})
				.returning();

			if (event.rules?.length) {
				await Promise.all(
					event.rules.map(async (rule) => {
						return await db
							.insert(schema.rules)
							.values({
								text: rule.text,
								eventId: insertedEvent.id
							})
							.returning();
					})
				);
			}

			await Promise.all(
				event.categories?.map(async (category) => {
					const categoryId = await getCategoryId(db, category.name);
					const [insertedEventCategory] = await db
						.insert(schema.eventCategories)
						.values({
							categoryId,
							eventId: insertedEvent.id
						})
						.returning();

					// Insert rules for category (with null check)
					if (category.rules?.length) {
						await Promise.all(
							category.rules.map(async (rule) => {
								await db.insert(schema.rules).values({
									text: rule.text,
									categoryId: insertedEventCategory.id
								});
							})
						);
					}

					// Insert prizes for category (with null check)
					if (category.prizes?.length) {
						await Promise.all(
							category.prizes.map(async (prize) => {
								await db.insert(schema.prizes).values({
									text: prize.text,
									position: prize.position,
									categoryId: insertedEventCategory.id
								});
							})
						);
					}
				})
			);

			await Promise.all(
				event.tickets?.map((ticket) =>
					seedEventTicket(db, insertedEvent.id, {
						username: ticket.username,
						origin: ('origin' in ticket ? ticket.origin : undefined) as TicketOrigin | undefined,
						status: ('status' in ticket ? ticket.status : undefined) as TicketStatus | undefined,
						revokedBy:
							'revokedBy' in ticket && typeof ticket.revokedBy === 'string'
								? ticket.revokedBy
								: undefined
					})
				)
			);
		})
	);
};
export default seed;
