import { describe, expect, it } from 'vitest';
import {
	isUserEligibleForEvent,
	nextEventIdAfterUserChange,
	nextUserIdAfterEventChange
} from './issueEligibility';

const users = [
	{
		id: 'u1',
		tickets: [
			{ eventId: 1, status: 'active' },
			{ eventId: 2, status: 'revoked' }
		]
	},
	{ id: 'u2', tickets: [] }
];

describe('isUserEligibleForEvent', () => {
	it('returns false for unknown users or active holders', () => {
		expect(isUserEligibleForEvent(users, 'missing', 1)).toBe(false);
		expect(isUserEligibleForEvent(users, 'u1', 1)).toBe(false);
	});

	it('returns true when the user has no active ticket for the event', () => {
		expect(isUserEligibleForEvent(users, 'u1', 2)).toBe(true);
		expect(isUserEligibleForEvent(users, 'u2', 1)).toBe(true);
	});
});

describe('nextUserIdAfterEventChange', () => {
	it('clears an unlocked ineligible user', () => {
		expect(
			nextUserIdAfterEventChange({
				userLocked: false,
				currentUserId: 'u1',
				nextEventId: 1,
				users
			})
		).toBe('');
	});

	it('keeps locked or eligible users', () => {
		expect(
			nextUserIdAfterEventChange({
				userLocked: true,
				currentUserId: 'u1',
				nextEventId: 1,
				users
			})
		).toBeUndefined();
		expect(
			nextUserIdAfterEventChange({
				userLocked: false,
				currentUserId: 'u2',
				nextEventId: 1,
				users
			})
		).toBeUndefined();
	});
});

describe('nextEventIdAfterUserChange', () => {
	it('clears an incompatible event for an unlocked user', () => {
		expect(
			nextEventIdAfterUserChange({
				userLocked: false,
				nextUserId: 'u1',
				eventId: 1,
				users
			})
		).toBe(0);
	});

	it('keeps locked users and compatible events', () => {
		expect(
			nextEventIdAfterUserChange({
				userLocked: true,
				nextUserId: 'u1',
				eventId: 1,
				users
			})
		).toBeUndefined();
		expect(
			nextEventIdAfterUserChange({
				userLocked: false,
				nextUserId: 'u2',
				eventId: 1,
				users
			})
		).toBeUndefined();
	});
});
