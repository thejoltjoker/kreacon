import { isBetweenDates } from '#lib/helpers/isBetweenDates';
import { db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export async function isVotingClosed(entryId: string) {
	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, entryId),
		with: { event: { columns: { votingOpenAt: true, votingCloseAt: true } } }
	});
	return (
		entry != null &&
		!isBetweenDates(new Date(), entry.event.votingOpenAt, entry.event.votingCloseAt)
	);
}
