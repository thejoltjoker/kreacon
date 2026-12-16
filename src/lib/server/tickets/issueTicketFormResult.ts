import type { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
import { issueTicketFormKinds } from '#lib/server/tickets/issueTicketFormKinds';
import type { IssueTicketRunResult } from '#lib/server/tickets/runIssueTicket';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { message, setError, type Infer, type SuperValidated } from 'sveltekit-superforms';

type IssueForm = SuperValidated<Infer<typeof issueTicketSchema>, SuperFormMessage>;

export function issueTicketFormResult(form: IssueForm, result: IssueTicketRunResult) {
	const kind = issueTicketFormKinds(result);
	if (kind.type === 'field_error') {
		return setError(form, kind.field, kind.message);
	}
	return message(form, { status: kind.status, text: kind.text });
}
