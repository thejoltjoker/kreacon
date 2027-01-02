import { invalidateRunningEvents } from '#lib/server/checkIn/runCheckIn';
import { db } from '#lib/server/db';
import { events } from '#lib/server/db/schema';
import { eq, asc, desc } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { adminCheck } from '../utils';
import { z } from 'zod/v4';
import { StatusCodes } from 'http-status-codes';
import { canPublishResults } from '#lib/results/resultsPublication';

const eventIdSchema = z.object({ eventId: z.coerce.number() });

async function parseResultsRequest(request: Request, locals: App.Locals) {
	adminCheck(locals);
	const parsed = eventIdSchema.safeParse(Object.fromEntries(await request.formData()));
	return parsed.success ? parsed.data.eventId : null;
}

export const load = (async ({ locals, url }) => {
	adminCheck(locals);
	const sortBy = url.searchParams.get('sortBy') ?? 'newest';
	const searchQuery = url.searchParams.get('q');
	let result;
	const sortOptions = {
		oldest: asc(events.createdAt),
		name_asc: asc(events.name),
		name_desc: desc(events.name),
		random: sql`random()`,
		newest: desc(events.createdAt)
	} as const;
	if (searchQuery) {
		result = await db
			.select()
			.from(events)
			.where(
				sql`to_tsvector('english', ${events.name} || ' ' || ${events.description}) 
					@@ websearch_to_tsquery('english', ${searchQuery})`
			)
			.orderBy(
				desc(
					sql`ts_rank(to_tsvector('english', ${events.name} || ' ' || ${events.description}),
						websearch_to_tsquery('english', ${searchQuery}))`
				),
				sortOptions[sortBy as keyof typeof sortOptions] ?? sortOptions.newest
			);
	} else {
		result = await db
			.select()
			.from(events)
			.orderBy(sortOptions[sortBy as keyof typeof sortOptions] ?? sortOptions.newest);
	}

	return { events: result, title: { text: 'Events', href: '/admin/events' } };
}) satisfies PageServerLoad;

export const actions = {
	delete: async ({ request, locals }) => {
		const schema = z.object({
			eventId: z.coerce.number(),
			sanityCheck: z.literal('heck yeah')
		});

		adminCheck(locals);

		const formData = await request.formData();
		try {
			const { eventId } = schema.parse(Object.fromEntries(formData.entries()));

			await db.delete(events).where(eq(events.id, Number(eventId)));
			invalidateRunningEvents();
		} catch (error) {
			console.error(error);
			return fail(StatusCodes.BAD_REQUEST, { message: "Couldn't delete event" });
		}
	},
	publishResults: async ({ request, locals }) => {
		const eventId = await parseResultsRequest(request, locals);
		if (eventId == null) return fail(StatusCodes.BAD_REQUEST, { message: 'Invalid event' });
		const event = await db.query.events.findFirst({
			columns: { id: true, votingCloseAt: true, resultsPublishedAt: true },
			where: eq(events.id, eventId)
		});
		if (!event) {
			return fail(StatusCodes.NOT_FOUND, { message: 'Event not found' });
		}
		if (event.resultsPublishedAt != null) return;
		if (!canPublishResults(event, new Date())) {
			return fail(StatusCodes.BAD_REQUEST, {
				message: "Results can't be published before voting has closed"
			});
		}
		await db.update(events).set({ resultsPublishedAt: new Date() }).where(eq(events.id, event.id));
	},
	unpublishResults: async ({ request, locals }) => {
		const eventId = await parseResultsRequest(request, locals);
		if (eventId == null) return fail(StatusCodes.BAD_REQUEST, { message: 'Invalid event' });
		const [unpublished] = await db
			.update(events)
			.set({ resultsPublishedAt: null })
			.where(eq(events.id, eventId))
			.returning({ id: events.id });
		if (!unpublished) return fail(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
} satisfies Actions;
