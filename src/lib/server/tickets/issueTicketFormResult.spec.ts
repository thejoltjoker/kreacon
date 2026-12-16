import { describe, expect, it } from 'vitest';
import { HOLDER_ACTIVE_MSG, issueTicketFormKinds } from './issueTicketFormKinds';

describe('issueTicketFormKinds', () => {
	it('maps run results to form outcomes', () => {
		expect(issueTicketFormKinds({ kind: 'holder_error', field: 'userId', message: 'x' })).toEqual({
			type: 'field_error',
			field: 'userId',
			message: 'x'
		});
		expect(issueTicketFormKinds({ kind: 'event_missing' })).toEqual({
			type: 'field_error',
			field: 'eventId',
			message: 'Event not found'
		});
		expect(issueTicketFormKinds({ kind: 'active_holder' })).toEqual({
			type: 'field_error',
			field: 'userId',
			message: HOLDER_ACTIVE_MSG
		});
		expect(issueTicketFormKinds({ kind: 'error' })).toEqual({
			type: 'message',
			status: 'error',
			text: 'Failed to issue ticket'
		});
		expect(issueTicketFormKinds({ kind: 'success', username: 'ada' })).toEqual({
			type: 'message',
			status: 'success',
			text: 'Ticket issued to ada'
		});
	});
});
