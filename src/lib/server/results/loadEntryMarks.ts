import db from '#lib/server/db';
import {
	entryMarks,
	type EntryMarks,
	type EventResults,
	type MarkableEntry
} from '#lib/results/entryMarks';
import { resultsVisible } from '#lib/results/resultsPublication';
import { inArray } from 'drizzle-orm';
import { loadRankedEvents } from './loadRankedEvents';

async function loadVisibleEventResults(eventIds: number[], viewerIsAdmin: boolean) {
	const resultsByEvent = new Map<number, EventResults>();
	if (eventIds.length === 0) return resultsByEvent;

	const events = await db.query.events.findMany({
		where: (table) => inArray(table.id, eventIds),
		columns: { id: true, name: true, resultsPublishedAt: true }
	});
	const visibleEvents = events.filter((event) => resultsVisible(event, { isAdmin: viewerIsAdmin }));
	if (visibleEvents.length === 0) return resultsByEvent;

	const ranked = await loadRankedEvents(
		db,
		visibleEvents.map((event) => event.id)
	);
	for (const event of visibleEvents) {
		const loaded = ranked.get(event.id);
		if (loaded) resultsByEvent.set(event.id, { eventName: event.name, ranking: loaded.ranking });
	}
	return resultsByEvent;
}

export async function loadEntryMarks(
	entries: MarkableEntry[],
	viewerIsAdmin: boolean
): Promise<Record<string, EntryMarks>> {
	const eventIds = [...new Set(entries.map((entry) => entry.eventId))];
	const resultsByEvent = await loadVisibleEventResults(eventIds, viewerIsAdmin);

	const marks: Record<string, EntryMarks> = {};
	for (const entry of entries) {
		const entryMark = entryMarks(resultsByEvent, entry);
		if (entryMark) marks[entry.id] = entryMark;
	}
	return marks;
}
