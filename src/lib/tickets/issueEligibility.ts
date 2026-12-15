export type IssueEligibleUser = {
	id: string;
	tickets: { eventId: number; status: string }[];
};

export function isUserEligibleForEvent(
	users: IssueEligibleUser[],
	userId: string,
	eventId: number
): boolean {
	const selected = users.find((user) => user.id === userId);
	if (!selected) return false;
	return !selected.tickets.some(
		(ticket) => ticket.eventId === eventId && ticket.status === 'active'
	);
}

/** Next userId after an event change; empty string clears an ineligible unlocked user. */
export function nextUserIdAfterEventChange(opts: {
	userLocked: boolean;
	currentUserId: string;
	nextEventId: number | undefined;
	users: IssueEligibleUser[];
}): string | undefined {
	if (opts.userLocked || !opts.currentUserId || opts.nextEventId == null) return undefined;
	if (isUserEligibleForEvent(opts.users, opts.currentUserId, opts.nextEventId)) return undefined;
	return '';
}

/** Next eventId after a user change; 0 clears an incompatible event. */
export function nextEventIdAfterUserChange(opts: {
	userLocked: boolean;
	nextUserId: string;
	eventId: number | undefined;
	users: IssueEligibleUser[];
}): number | undefined {
	if (opts.userLocked) return undefined;
	if (!opts.nextUserId || opts.eventId == null) return undefined;
	if (isUserEligibleForEvent(opts.users, opts.nextUserId, opts.eventId)) return undefined;
	return 0;
}
