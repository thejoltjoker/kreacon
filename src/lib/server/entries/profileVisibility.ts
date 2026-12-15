import { publiclyVisibleEntry } from '#lib/server/entryVisibility';
import { and, type SQL } from 'drizzle-orm';

/** Restrict to the profile owner's Entries, applying public visibility for non-owners. */
export function profileEntriesWhere(
	isOwner: boolean,
	ownerUserIdEq: SQL,
	userId: Parameters<typeof publiclyVisibleEntry>[0],
	eventId: Parameters<typeof publiclyVisibleEntry>[1],
	status: Parameters<typeof publiclyVisibleEntry>[2]
) {
	if (isOwner) return ownerUserIdEq;
	return and(ownerUserIdEq, publiclyVisibleEntry(userId, eventId, status));
}
