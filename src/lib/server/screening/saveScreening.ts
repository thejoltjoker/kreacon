import { nextScreeningSettings, type ScreeningInput } from '#lib/screening/screeningSettings';
import { screenings } from '#lib/server/db/schema';
import type { db as Db } from '#lib/server/db';
import { loadScreeningSetup } from './loadScreeningSetup';

export async function saveScreening(tx: typeof Db, eventId: number, input: ScreeningInput) {
	const setup = await loadScreeningSetup(tx, eventId);
	if (setup == null) return false;
	const existing = await tx.query.screenings.findFirst({
		where: (table, { eq }) => eq(table.eventId, eventId)
	});
	const next = nextScreeningSettings(existing ?? null, input, setup.entries);
	await tx
		.insert(screenings)
		.values({ eventId, ...next })
		.onConflictDoUpdate({ target: screenings.eventId, set: next });
	return true;
}
