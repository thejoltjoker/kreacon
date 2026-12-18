import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { buildResultsPreview } from '#lib/results/resultsPreview';
import db from '#lib/server/db';
import { loadRankedEvents } from '#lib/server/results/loadRankedEvents';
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

	const { entries, ranking } = (await loadRankedEvents(db, [eventId])).get(eventId)!;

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
