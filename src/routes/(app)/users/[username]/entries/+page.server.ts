import db from '#lib/server/db';
import {
	buildUserEntriesVisibility,
	fetchUserEntriesPage
} from '#lib/server/entries/fetchUserEntriesPage';
import { parseEntriesPageParams } from '#lib/server/entries/parseEntriesPageParams';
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

	const visibility = buildUserEntriesVisibility(user.id, locals.user?.id);
	const result = await db.transaction((tx) =>
		fetchUserEntriesPage(tx, { visibility, sortBy, perPage, page })
	);

	return {
		entries: result.entries,
		count: result.totalCount.count,
		perPage
	};
}) satisfies PageServerLoad;
