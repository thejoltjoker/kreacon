import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { loadPlayerData } from '#lib/server/screening/loadPlayerData';
import { adminCheck } from '../../../../utils';
import type { PageServerLoad } from './$types';

export const load = (async ({ params, locals }) => {
	adminCheck(locals);
	const data = await loadPlayerData(Number(params.id));
	if (data == null) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
	return {
		...data,
		title: { text: 'Screening', href: `/admin/events/${data.event.id}/screening` }
	};
}) satisfies PageServerLoad;
