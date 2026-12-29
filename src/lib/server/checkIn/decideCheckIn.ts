import { isOnVenueNetwork } from '#lib/events/venueNetwork';

export type CheckInEvent = {
	id: number;
	slug: string;
	name: string;
	submissionsOpenAt: Date;
	votingCloseAt: Date;
	venueNetwork: readonly string[];
};

type CheckInDecision = { kind: 'skip' } | { kind: 'check_in'; events: CheckInEvent[] };

/** Which running Events a request from `ip` checks the User in to. Never touches the database. */
export function decideCheckIn({
	user,
	events,
	ip,
	now
}: {
	user: { id: string; emailVerifiedAt: Date | null } | null | undefined;
	events: readonly CheckInEvent[];
	ip: string;
	now: Date;
}): CheckInDecision {
	if (!user?.emailVerifiedAt) return { kind: 'skip' };
	const matching = events.filter(
		(event) =>
			now >= event.submissionsOpenAt &&
			now <= event.votingCloseAt &&
			isOnVenueNetwork(ip, event.venueNetwork)
	);
	return matching.length > 0 ? { kind: 'check_in', events: matching } : { kind: 'skip' };
}
