import { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
import { issueTicketFormResult } from '#lib/server/tickets/issueTicketFormResult';
import {
	adminTicketsQueryFromUrl,
	queryAdminTicketsPage,
	resolveTicketUsernameFilter
} from '#lib/server/tickets/loadAdminTickets';
import { runIssueTicket } from '#lib/server/tickets/runIssueTicket';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { fail } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { adminCheck } from '../utils';
import type { Actions, PageServerLoad } from './$types';

export const load = (async ({ locals, url }) => {
	adminCheck(locals);
	const query = adminTicketsQueryFromUrl(url);
	const { user, unknownUsername } = await resolveTicketUsernameFilter(query.username);

	const issueForm = await superValidate<Infer<typeof issueTicketSchema>, SuperFormMessage>(
		zod4(issueTicketSchema),
		{ id: 'issueForm' }
	);

	const result = await queryAdminTicketsPage({
		page: query.page,
		perPage: query.perPage,
		sortBy: query.sortBy,
		userId: user?.id,
		eventId: query.event ? Number(query.event) : undefined,
		status: query.status,
		origin: query.origin,
		unknownUsername
	});

	return {
		tickets: result.tickets,
		events: result.allEvents,
		issueUsers: result.issueUsers,
		issueForm,
		pagination: {
			page: query.page,
			perPage: query.perPage,
			count: result.totalCount.count
		},
		title: { text: 'Tickets', href: '/admin/tickets' }
	};
}) satisfies PageServerLoad;

export const actions = {
	issue: async ({ request, locals }) => {
		adminCheck(locals);

		const form = await superValidate<Infer<typeof issueTicketSchema>, SuperFormMessage>(
			request,
			zod4(issueTicketSchema),
			{ id: 'issueForm' }
		);
		if (!form.valid) return fail(StatusCodes.BAD_REQUEST, { issueForm: form });

		const result = await runIssueTicket(form.data.userId, form.data.eventId);
		return issueTicketFormResult(form, result);
	}
} satisfies Actions;
