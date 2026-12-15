import { db } from '#lib/server/db';
import { events } from '#lib/server/db/schema';
import type { SelectEvent } from '#lib/server/db/schema/event';
import { eq } from 'drizzle-orm';

export type ValidatedTicketRef = {
	slug?: string | null;
	event?: string | null;
};

/** Resolve an Event from a validated external Ticket reference. */
export async function resolveTicketEvent(
	validated: ValidatedTicketRef
): Promise<SelectEvent | undefined> {
	if (validated.slug) {
		const bySlug = await db.query.events.findFirst({
			where: eq(events.slug, validated.slug)
		});
		if (bySlug) return bySlug;
	}
	if (validated.event) {
		return db.query.events.findFirst({
			where: eq(events.name, validated.event)
		});
	}
	return undefined;
}

export function isValidTicketRef(validated: ValidatedTicketRef | null | undefined): boolean {
	if (!validated) return false;
	return Boolean(validated.slug || validated.event);
}
