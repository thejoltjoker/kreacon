export const CHECK_IN_FLASH_COOKIE = 'kreacon_check_in';
export const CHECK_IN_FLASH_MAX_AGE_SECONDS = 60;

type CheckInFlash = { slug: string; name: string };

export function encodeCheckInFlash(flash: CheckInFlash): string {
	return encodeURIComponent(JSON.stringify(flash));
}

export function decodeCheckInFlash(value: string | undefined): CheckInFlash | null {
	if (!value) return null;
	try {
		const parsed: unknown = JSON.parse(decodeURIComponent(value));
		if (
			parsed != null &&
			typeof parsed === 'object' &&
			'slug' in parsed &&
			'name' in parsed &&
			typeof parsed.slug === 'string' &&
			typeof parsed.name === 'string'
		) {
			return { slug: parsed.slug, name: parsed.name };
		}
	} catch {
		return null;
	}
	return null;
}

const COMPANION_PATH = /^\/events\/[^/]+\/live\/?$/;

/** What the layout does with the flash cookie: the companion route clears it without the dialog. */
export function resolveCheckInFlash({
	cookie,
	pathname
}: {
	cookie: string | undefined;
	pathname: string;
}): { clear: boolean; flash: CheckInFlash | null } {
	if (cookie === undefined) return { clear: false, flash: null };
	if (COMPANION_PATH.test(pathname)) return { clear: true, flash: null };
	return { clear: true, flash: decodeCheckInFlash(cookie) };
}
