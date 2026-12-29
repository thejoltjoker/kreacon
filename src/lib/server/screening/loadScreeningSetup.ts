import type { PlanEntry } from '#lib/screening/buildScreeningPlan';
import type { ScreeningTrack } from '#lib/screening/musicTracks';
import { resolveScreeningSettings } from '#lib/screening/screeningSettings';
import type { db as Db } from '#lib/server/db';

type Tx = Pick<typeof Db, 'query'>;

async function loadScreeningMusic(tx: Tx, fileIds: string[]): Promise<ScreeningTrack[]> {
	if (fileIds.length === 0) return [];
	const found = await tx.query.files.findMany({
		where: (table, { inArray }) => inArray(table.id, fileIds)
	});
	const byId = new Map(found.map((file) => [file.id, file]));
	return fileIds.flatMap((id): ScreeningTrack[] => {
		const file = byId.get(id);
		if (file == null) return [];
		return [{ fileId: file.id, name: file.name, url: file.url, type: file.type, size: file.size }];
	});
}

type SetupEvent = NonNullable<Awaited<ReturnType<typeof findSetupEvent>>>;

function toPlanEntries(event: SetupEvent): PlanEntry[] {
	const eventCategoryByCategoryId = new Map(
		event.eventCategories.map((eventCategory) => [eventCategory.categoryId, eventCategory])
	);
	return event.entries.flatMap((entry): PlanEntry[] => {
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
}

type FileRef = { url: string; size: number; type: string };

function fileFields(file: FileRef | null | undefined) {
	return { url: file?.url ?? null, file: file ?? null };
}

function toFilesByEntry(event: SetupEvent) {
	return Object.fromEntries(
		event.entries.map((entry) => {
			const media = fileFields(entry.media);
			const preview = fileFields(entry.preview);
			const recording = fileFields(entry.recording);
			return [
				entry.id,
				{
					mediaUrl: media.url,
					previewUrl: preview.url,
					recordingUrl: recording.url,
					media: media.file,
					preview: preview.file,
					recording: recording.file
				}
			];
		})
	);
}

function findSetupEvent(tx: Tx, eventId: number) {
	return tx.query.events.findFirst({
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
					media: { columns: { url: true, size: true, type: true } },
					preview: { columns: { url: true, size: true, type: true } },
					recording: { columns: { url: true, size: true, type: true } }
				}
			}
		}
	});
}

export async function loadScreeningSetup(tx: Tx, eventId: number) {
	const event = await findSetupEvent(tx, eventId);
	if (event == null) return null;
	const screening =
		(await tx.query.screenings.findFirst({
			where: (table, { eq }) => eq(table.eventId, eventId)
		})) ?? null;

	const entries = toPlanEntries(event);
	const files = toFilesByEntry(event);
	const categories = event.eventCategories.map((eventCategory) => ({
		eventCategoryId: eventCategory.id,
		name: eventCategory.category.name
	}));
	const settings = resolveScreeningSettings(screening, {
		eventId: event.id,
		eventCategoryIds: categories.map((category) => category.eventCategoryId)
	});
	const music = await loadScreeningMusic(tx, screening?.musicFileIds ?? []);
	return {
		event: { id: event.id, name: event.name, slug: event.slug, tagline: event.tagline },
		files,
		categories,
		entries,
		settings,
		music,
		updatedAt: screening?.updatedAt ?? null
	};
}
