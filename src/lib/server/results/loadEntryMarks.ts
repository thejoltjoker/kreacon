import db from '#lib/server/db';
import { entryMarks, type EntryMarks, type EventResults } from '#lib/results/entryMarks';
import { rankEntries } from '#lib/results/rankEntries';
import { resultsVisible } from '#lib/results/resultsPublication';
import { inArray } from 'drizzle-orm';

type MarkableEntry = {
	id: string;
	eventId: number;
	categoryId: number;
	category: { name: string };
};

async function loadEventResults(eventIds: number[], viewerIsAdmin: boolean) {
	const resultsByEvent = new Map<number, EventResults>();
	if (eventIds.length === 0) return resultsByEvent;

	const events = await db.query.events.findMany({
		where: (table) => inArray(table.id, eventIds),
		columns: { id: true, name: true, resultsPublishedAt: true }
	});
	const visibleEvents = events.filter((event) => resultsVisible(event, { isAdmin: viewerIsAdmin }));
	if (visibleEvents.length === 0) return resultsByEvent;

	const ranked = await db.query.entries.findMany({
		where: (table) =>
			inArray(
				table.eventId,
				visibleEvents.map((event) => event.id)
			),
		columns: { id: true, userId: true, categoryId: true, status: true, eventId: true },
		with: {
			ticket: { columns: { status: true } },
			votes: { columns: { userId: true } },
			reactions: { columns: { userId: true } }
		}
	});

	for (const event of visibleEvents) {
		const eventEntries = ranked
			.filter((entry) => entry.eventId === event.id)
			.map((entry) => ({ ...entry, votes: entry.votes.length }));
		resultsByEvent.set(event.id, { eventName: event.name, ranking: rankEntries(eventEntries) });
	}
	return resultsByEvent;
}

export async function loadEntryMarks(
	entries: MarkableEntry[],
	viewerIsAdmin: boolean
): Promise<Record<string, EntryMarks>> {
	const eventIds = [...new Set(entries.map((entry) => entry.eventId))];
	const resultsByEvent = await loadEventResults(eventIds, viewerIsAdmin);

	const marks: Record<string, EntryMarks> = {};
	for (const entry of entries) {
		const entryMark = entryMarks(resultsByEvent, entry);
		if (entryMark) marks[entry.id] = entryMark;
	}
	return marks;
}
