import { db } from '#lib/server/db';
import { events, tickets } from '#lib/server/db/schema';
import env from '#lib/env';
import { gte } from 'drizzle-orm';
import type { RequestEvent } from '@sveltejs/kit';
import {
	CHECK_IN_FLASH_COOKIE,
	CHECK_IN_FLASH_MAX_AGE_SECONDS,
	encodeCheckInFlash
} from './checkInFlash';
import { decideCheckIn, type CheckInEvent } from './decideCheckIn';
import { mayForgeClientIp } from './forgedClientIp';
import { createRunningEventsCache } from './runningEventsCache';

const DEFAULT_TTL_MS = 60_000;
const MAX_REMEMBERED = 10_000;

const runningEvents = createRunningEventsCache({
	ttlMs: env.CHECK_IN_CACHE_TTL_MS ?? DEFAULT_TTL_MS,
	load: () =>
		db
			.select({
				id: events.id,
				slug: events.slug,
				name: events.name,
				submissionsOpenAt: events.submissionsOpenAt,
				votingCloseAt: events.votingCloseAt,
				venueNetwork: events.venueNetwork
			})
			.from(events)
			.where(gte(events.votingCloseAt, new Date()))
			.then((rows) => rows.filter((row) => row.venueNetwork.length > 0))
});

export function invalidateRunningEvents() {
	runningEvents.invalidate();
}

const checkedIn = new Set<string>();

function clientIp(event: RequestEvent): string | null {
	if (
		mayForgeClientIp({
			forgeFlag: env.E2E_FORGE_CLIENT_IP,
			nodeEnv: env.NODE_ENV,
			addressHeader: env.ADDRESS_HEADER
		})
	) {
		const forged = event.request.headers.get('x-client-ip');
		if (forged) return forged;
	}
	try {
		return event.getClientAddress();
	} catch {
		return null;
	}
}

export async function runCheckIn(event: RequestEvent): Promise<void> {
	const { user } = event.locals;
	if (!user?.emailVerifiedAt) return;
	const ip = clientIp(event);
	if (!ip) return;

	const decision = decideCheckIn({
		user,
		events: await runningEvents.get(),
		ip,
		now: new Date()
	});
	if (decision.kind === 'skip') return;

	const fresh = decision.events.filter((e) => !checkedIn.has(`${user.id}:${e.id}`));
	if (fresh.length === 0) return;

	const inserted = await insertCheckIns(user.id, fresh);

	if (checkedIn.size > MAX_REMEMBERED) checkedIn.clear();
	for (const e of fresh) checkedIn.add(`${user.id}:${e.id}`);

	const first = pickFirst(fresh, inserted);
	if (first) setFlashCookie(event, first);
}

function pickFirst(candidates: CheckInEvent[], inserted: { eventId: number }[]) {
	const ids = new Set(inserted.map((row) => row.eventId));
	const match = candidates.find((candidate) => ids.has(candidate.id));
	return match ? { slug: match.slug, name: match.name } : null;
}

function insertCheckIns(userId: string, fresh: CheckInEvent[]) {
	return db
		.insert(tickets)
		.values(
			fresh.map((e) => ({
				userId,
				eventId: e.id,
				origin: 'check_in' as const,
				code: crypto.randomUUID()
			}))
		)
		.onConflictDoNothing({ target: [tickets.userId, tickets.eventId] })
		.returning({ eventId: tickets.eventId });
}

function setFlashCookie(event: RequestEvent, first: { slug: string; name: string }) {
	event.cookies.set(CHECK_IN_FLASH_COOKIE, encodeCheckInFlash(first), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: event.url.protocol === 'https:',
		maxAge: CHECK_IN_FLASH_MAX_AGE_SECONDS
	});
}
