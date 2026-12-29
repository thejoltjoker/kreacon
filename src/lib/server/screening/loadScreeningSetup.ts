import type { PlanEntry } from '#lib/screening/buildScreeningPlan';
import { resolveScreeningSettings } from '#lib/screening/screeningSettings';
import type { db as Db } from '#lib/server/db';

type Tx = Pick<typeof Db, 'query'>;

export async function loadScreeningSetup(tx: Tx, eventId: number) {
	const event = await tx.query.events.findFirst({
		columns: { id: true, name: true, slug: true, tagline: true },
		where: (table, { eq }) => eq(table.id, eventId),
		with: {
			eventCategories: {
				orderBy: (table, { asc }) => [asc(table.id)],
				with: { category: { columns: { id: true, name: true, mediaType: true } } }
			},
			entries: {
				where: (table, { eq }) => eq(table.status, 'published'),
				orderBy: (table, { asc }) => [asc(table.createdAt), asc(table.id)],
				columns: {
					id: true,
					title: true,
					categoryId: true,
					status: true,
					mediaId: true,
					previewId: true,
					recordingId: true
				},
				with: {
					ticket: { columns: { status: true } },
					user: { columns: { username: true } },
					media: { columns: { url: true } },
					preview: { columns: { url: true } },
					recording: { columns: { url: true } }
				}
			}
		}
	});
	if (event == null) return null;
	const screening =
		(await tx.query.screenings.findFirst({
			where: (table, { eq }) => eq(table.eventId, eventId)
		})) ?? null;

	const eventCategoryByCategoryId = new Map(
		event.eventCategories.map((eventCategory) => [eventCategory.categoryId, eventCategory])
	);
	const entries = event.entries.flatMap((entry): PlanEntry[] => {
		const eventCategory = eventCategoryByCategoryId.get(entry.categoryId);
		if (eventCategory == null) return [];
		return [
			{
				id: entry.id,
				title: entry.title,
				author: entry.user.username,
				eventCategoryId: eventCategory.id,
				categoryName: eventCategory.category.name,
				mediaType: eventCategory.category.mediaType,
				mediaId: entry.mediaId,
				previewId: entry.previewId,
				recordingId: entry.recordingId,
				status: entry.status,
				ticketStatus: entry.ticket.status
			}
		];
	});
	const files = Object.fromEntries(
		event.entries.map((entry) => [
			entry.id,
			{
				mediaUrl: entry.media?.url ?? null,
				previewUrl: entry.preview?.url ?? null,
				recordingUrl: entry.recording?.url ?? null
			}
		])
	);
	const categories = event.eventCategories.map((eventCategory) => ({
		eventCategoryId: eventCategory.id,
		name: eventCategory.category.name
	}));
	const settings = resolveScreeningSettings(screening, {
		eventId: event.id,
		eventCategoryIds: categories.map((category) => category.eventCategoryId)
	});
	return {
		event: { id: event.id, name: event.name, slug: event.slug, tagline: event.tagline },
		files,
		categories,
		entries,
		settings,
		updatedAt: screening?.updatedAt ?? null
	};
}
