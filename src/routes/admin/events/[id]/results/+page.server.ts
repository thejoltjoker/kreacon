import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { rankEntries } from '#lib/results/rankEntries';
import { buildResultsPreview } from '#lib/results/resultsPreview';
import db from '#lib/server/db';
import { adminCheck } from '../../../utils';
import type { PageServerLoad } from './$types';

export const load = (async ({ params, locals }) => {
	adminCheck(locals);
	const eventId = Number(params.id);
	if (!Number.isInteger(eventId)) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}

	const event = await db.query.events.findFirst({
		columns: { id: true, name: true, resultsPublishedAt: true },
		where: (table, { eq }) => eq(table.id, eventId),
		with: {
			eventCategories: { with: { category: { columns: { id: true, name: true } } } }
		}
	});
	if (event == null) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}

	const entries = await db.query.entries.findMany({
		columns: { id: true, userId: true, categoryId: true, status: true, title: true },
		where: (table, { eq }) => eq(table.eventId, eventId),
		with: {
			user: { columns: { username: true } },
			ticket: { columns: { status: true } },
			votes: { columns: { userId: true } },
			reactions: { columns: { userId: true } }
		}
	});

	const ranking = rankEntries(
		entries.map((entry) => ({
			id: entry.id,
			userId: entry.userId,
			categoryId: entry.categoryId,
			status: entry.status,
			ticket: entry.ticket,
			votes: entry.votes.length,
			reactions: entry.reactions
		}))
	);

	const preview = buildResultsPreview(
		ranking,
		entries.map((entry) => ({
			id: entry.id,
			title: entry.title,
			username: entry.user.username,
			votes: entry.votes.length,
			reactions: entry.reactions.filter((r) => r.userId !== entry.userId).length
		})),
		event.eventCategories.map((eventCategory) => eventCategory.category)
	);

	return {
		event: { id: event.id, name: event.name, resultsPublishedAt: event.resultsPublishedAt },
		preview,
		title: { text: 'Events', href: '/admin/events' }
	};
}) satisfies PageServerLoad;
