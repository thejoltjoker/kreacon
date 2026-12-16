import { db } from '#lib/server/db';
import { entries } from '#lib/server/db/schema';
import { entryCoverColumns, entryDetailWith } from '#lib/server/entries/entryDetailQuery';
import { createBackendLogger } from '#lib/server/logger';
import { eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const logger = createBackendLogger('/entries/[id]');

export const load = (async ({ params, locals }) => {
	const { id } = params;
	logger.info(`Loading entry with ID: ${id}`);

	const result = await db.transaction(async (tx) => {
		return await tx.query.entries.findFirst({
			where: eq(entries.id, id),
			columns: entryCoverColumns,
			with: entryDetailWith
		});
	});

	if (!result) {
		logger.warn(`Entry with ID: ${id} not found`);
	}

	const title = result?.event
		? { text: result.event.name, href: `/entries?event=${result.event.id}` }
		: { text: 'Entries', href: '/entries' };
	return { entry: result, user: locals.user, title };
}) satisfies PageServerLoad;
