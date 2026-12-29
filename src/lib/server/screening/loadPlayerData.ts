import QRCode from 'qrcode';
import { buildScreeningPlan } from '#lib/screening/buildScreeningPlan';
import db from '#lib/server/db';
import { loadScreeningSetup } from '#lib/server/screening/loadScreeningSetup';
import { createPublicUrl } from '#lib/utils';

/** The Screening as the server has it now: what the player prepares, and compares against. */
export async function loadPlayerData(eventId: number) {
	const setup = Number.isInteger(eventId) ? await loadScreeningSetup(db, eventId) : null;
	if (setup == null) return null;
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
		qr
	};
}
