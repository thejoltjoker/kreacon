import { describe, expect, it } from 'vitest';
import { decideCheckIn, type CheckInEvent } from './decideCheckIn';

const now = new Date('2026-05-10T12:00:00Z');
const verifiedUser = { id: 'u1', emailVerifiedAt: new Date('2026-01-01T00:00:00Z') };

const running: CheckInEvent = {
	id: 1,
	slug: 'beacon-2026',
	name: 'Beacon 2026',
	submissionsOpenAt: new Date('2026-05-01T00:00:00Z'),
	votingCloseAt: new Date('2026-05-20T00:00:00Z'),
	venueNetwork: ['158.174.191.112/29']
};

describe('decideCheckIn', () => {
	it('checks a verified User in on a listed CIDR inside the window', () => {
		expect(
			decideCheckIn({ user: verifiedUser, events: [running], ip: '158.174.191.115', now })
		).toEqual({ kind: 'check_in', events: [running] });
	});

	it('does nothing off the venue network', () => {
		expect(
			decideCheckIn({ user: verifiedUser, events: [running], ip: '158.174.191.200', now })
		).toEqual({ kind: 'skip' });
	});

	it('does nothing before submissions open or after voting closes', () => {
		const before = new Date('2026-04-30T23:59:59Z');
		const after = new Date('2026-05-20T00:00:01Z');
		for (const at of [before, after]) {
			expect(
				decideCheckIn({ user: verifiedUser, events: [running], ip: '158.174.191.115', now: at })
			).toEqual({ kind: 'skip' });
		}
	});

	it('covers the window edges', () => {
		for (const at of [running.submissionsOpenAt, running.votingCloseAt]) {
			expect(
				decideCheckIn({ user: verifiedUser, events: [running], ip: '158.174.191.115', now: at })
					.kind
			).toBe('check_in');
		}
	});

	it('skips signed-out and unverified Users', () => {
		const args = { events: [running], ip: '158.174.191.115', now };
		expect(decideCheckIn({ ...args, user: null })).toEqual({ kind: 'skip' });
		expect(decideCheckIn({ ...args, user: { id: 'u2', emailVerifiedAt: null } })).toEqual({
			kind: 'skip'
		});
	});

	it('returns only the Events whose network and window match', () => {
		const otherNetwork = { ...running, id: 2, venueNetwork: ['10.0.0.0/8'] };
		const closed = { ...running, id: 3, votingCloseAt: new Date('2026-05-02T00:00:00Z') };
		expect(
			decideCheckIn({
				user: verifiedUser,
				events: [otherNetwork, closed, running],
				ip: '158.174.191.115',
				now
			})
		).toEqual({ kind: 'check_in', events: [running] });
	});
});
