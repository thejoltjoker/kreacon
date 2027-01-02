import { CHECK_IN_FLASH_COOKIE, resolveCheckInFlash } from '#lib/server/checkIn/checkInFlash';
import type { LayoutServerLoad } from './$types';

export const load = (async ({ locals, url, cookies }) => {
	const { user } = locals;
	const path = url.pathname;
	const title = path === '/' ? 'Kreacon' : path.split('/').pop()?.replace(/-/g, ' ') || 'Not Found';

	const { clear, flash, companion } = resolveCheckInFlash({
		cookie: cookies.get(CHECK_IN_FLASH_COOKIE),
		pathname: path
	});
	if (clear) cookies.delete(CHECK_IN_FLASH_COOKIE, { path: '/' });

	return {
		user,
		title: { text: title, href: path },
		pathname: url.pathname,
		checkInFlash: companion ? null : flash,
		companionCheckIn: companion ? flash : null
	};
}) satisfies LayoutServerLoad;
