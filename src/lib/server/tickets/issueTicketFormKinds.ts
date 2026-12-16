import type { IssueTicketRunResult } from '#lib/server/tickets/runIssueTicket';

export const HOLDER_ACTIVE_MSG = 'User already holds an active ticket for this event';

export type IssueTicketFormKind =
	| { type: 'field_error'; field: 'userId' | 'eventId'; message: string }
	| { type: 'message'; status: 'error' | 'success'; text: string };

export function issueTicketFormKinds(result: IssueTicketRunResult): IssueTicketFormKind {
	const byKind: Record<IssueTicketRunResult['kind'], () => IssueTicketFormKind> = {
		holder_error: () => ({
			type: 'field_error',
			field: 'userId',
			message: result.kind === 'holder_error' ? result.message : ''
		}),
		event_missing: () => ({
			type: 'field_error',
			field: 'eventId',
			message: 'Event not found'
		}),
		active_holder: () => ({
			type: 'field_error',
			field: 'userId',
			message: HOLDER_ACTIVE_MSG
		}),
		error: () => ({
			type: 'message',
			status: 'error',
			text: 'Failed to issue ticket'
		}),
		success: () => ({
			type: 'message',
			status: 'success',
			text: `Ticket issued to ${result.kind === 'success' ? result.username : ''}`
		})
	};
	return byKind[result.kind]();
}
