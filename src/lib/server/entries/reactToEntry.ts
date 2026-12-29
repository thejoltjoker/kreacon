import { and, eq } from 'drizzle-orm';
import { db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import reactions from '#lib/server/db/schema/reaction';
import { getReactionRelay } from '#lib/server/live/reactionRelay';

export type ReactToEntryResult =
	{ found: false } | { found: true; saved: boolean; forwarded: boolean };

/**
 * Stores the User's latest Reaction (only when the emoji changed) and forwards the tap to the
 * Admin stream when that Entry is on screen.
 */
export async function reactToEntry(input: {
	userId: string;
	entryId: string;
	value: string;
}): Promise<ReactToEntryResult> {
	const entry = await db.query.entries.findFirst({
		where: eq(entries.id, input.entryId),
		columns: { id: true },
		with: { event: { columns: { slug: true } } }
	});
	if (entry == null) return { found: false };

	const stored = await db.query.reactions.findFirst({
		where: and(eq(reactions.userId, input.userId), eq(reactions.entryId, input.entryId)),
		columns: { value: true }
	});
	const saved = stored?.value !== input.value;
	if (saved) {
		await db
			.insert(reactions)
			.values(input)
			.onConflictDoUpdate({
				target: [reactions.userId, reactions.entryId],
				set: { value: input.value }
			});
	}

	const forwarded = getReactionRelay().relay({ slug: entry.event.slug, ...input });
	return { found: true, saved, forwarded };
}
