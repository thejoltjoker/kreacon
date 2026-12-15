import { entries } from '#lib/server/db/schema';
import { entryListVisibility } from '#lib/server/entryVisibility';
import { and, eq, type SQL } from 'drizzle-orm';

export function userEntriesVisibility(opts: {
	ownerUserId: string;
	viewerIsOwner: boolean;
}): SQL | undefined {
	return and(
		eq(entries.userId, opts.ownerUserId),
		opts.viewerIsOwner
			? undefined
			: entryListVisibility(undefined, {
					userId: entries.userId,
					eventId: entries.eventId,
					status: entries.status
				})
	);
}
