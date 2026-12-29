import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import QRCode from 'qrcode';
import { buildScreeningPlan } from '#lib/screening/buildScreeningPlan';
import db from '#lib/server/db';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
import { createPublicUrl } from '#lib/utils';
import { adminCheck } from '../../../../utils';
import type { PageServerLoad } from './$types';

export const load = (async ({ params, locals }) => {
	adminCheck(locals);
	const eventId = Number(params.id);
	const setup = Number.isInteger(eventId) ? await loadScreeningSetup(db, eventId) : null;
	if (setup == null) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
	const liveUrl = createPublicUrl(`/events/${setup.event.slug}/live`);
	const qr = await QRCode.toDataURL(liveUrl, {
		width: 600,
		margin: 1,
		color: { dark: '#000000', light: '#FFFFFF' }
	});
	return {
		event: setup.event,
		plan: buildScreeningPlan(setup.settings, setup.entries),
		files: setup.files,
		music: setup.music,
		liveUrl,
		qr,
		title: { text: 'Screening', href: `/admin/events/${setup.event.id}/screening` }
	};
}) satisfies PageServerLoad;
