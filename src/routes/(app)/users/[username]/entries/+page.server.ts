import db from '#lib/server/db';
import { fetchUserEntriesPage } from '#lib/server/entries/fetchUserEntriesPage';
import { parseEntriesPageParams } from '#lib/server/entries/parseEntriesPageParams';
import { loadEntryMarks } from '#lib/server/results/loadEntryMarks';
import { isAdmin } from '../../../../admin/utils';
import { users } from '#lib/server/db/schema/user';
import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import type { PageServerLoad } from './$types';

export const load = (async ({ params, url, locals }) => {
	const { sortBy, page, perPage } = parseEntriesPageParams(url);
	const user = await db.query.users.findFirst({
		where: eq(users.username, params.username),
		with: { avatar: { columns: { url: true } } }
	});
	if (!user) throw error(StatusCodes.NOT_FOUND, 'User not found');

	const result = await db.transaction((tx) =>
		fetchUserEntriesPage(tx, {
			ownerUserId: user.id,
			viewerIsOwner: locals.user?.id === user.id,
			sortBy,
			perPage,
			page
		})
	);

	const marks = await loadEntryMarks(result.entries, { isAdmin: isAdmin(locals) });

	return {
		entries: result.entries,
		marks,
		count: result.totalCount.count,
		perPage
	};
}) satisfies PageServerLoad;
