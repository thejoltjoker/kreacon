import db from '#lib/server/db';
import { eventCategories, events } from '#lib/server/db/schema';
import { resultsVisible } from '#lib/results/resultsPublication';
import { loadEventResults } from '#lib/server/results/loadEventResults';
import { activeTicket } from '#lib/server/tickets';
import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { isAdmin } from '../../../admin/utils';
import type { PageServerLoad } from './$types';

export const load = (async ({ params, locals }) => {
	const result = await db.transaction(async (tx) => {
		const event = await tx.query.events.findFirst({
			where: eq(events.slug, params.slug),
			columns: {
				id: true,
				name: true,
				ticketRequired: true,
				tagline: true,
				description: true,
				votingOpenAt: true,
				votingCloseAt: true,
				submissionsOpenAt: true,
				submissionsCloseAt: true,
				resultsPublishedAt: true
			},
			with: {
				rules: { columns: { text: true } },
				tickets: { columns: { id: true }, where: activeTicket }
			}
		});

		if (!event) {
			throw error(StatusCodes.NOT_FOUND, 'Event not found');
		}

		const categories = await tx.query.eventCategories.findMany({
			where: eq(eventCategories.eventId, event.id),
			with: {
				category: true,
				rules: true
			}
		});

		const { resultsPublishedAt, ...publicEvent } = event;
		const results = resultsVisible({ resultsPublishedAt }, { isAdmin: isAdmin(locals) })
			? await loadEventResults(
					tx,
					event.id,
					categories.map(({ category }) => ({ id: category.id, name: category.name }))
				)
			: null;

		return {
			categories,
			results,
			event: { ...publicEvent, participants: event.tickets.length }
		};
	});

	const title = { text: 'Events', href: '/events' };
	const { event, results } = result;
	const categories = result.categories.map((category) => ({
		...category.category,
		rules: category.rules
	}));
	return { categories, event, results, title };
}) satisfies PageServerLoad;
