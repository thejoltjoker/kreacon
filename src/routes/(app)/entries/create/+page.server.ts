import type { MediaType } from '#lib/types/mediaTypes';
import { isPreviewMissing } from '#lib/entries/preview';
import { createEntrySchema } from '#lib/schemas/entry';
import db from '#lib/server/db';
import { events as eventsTable, tickets } from '#lib/server/db/schema';
import entries from '#lib/server/db/schema/entry';
import { error, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { createBackendLogger } from '#lib/server/logger';
import { REVOKED_TICKET_READD_ERROR } from '#lib/server/tickets';
import { decideSubmissionTicket } from '#lib/server/tickets/submissionTicket';
import { isSubmissionOpen, submissionWindowOpen } from '#lib/server/events/submissionWindow';
import { isAuthenticated, isEmailVerified } from '../../utils';
import { assertValidRecording } from '#lib/server/entries/validateRecording';
import { getActiveNotice } from '#lib/server/notices';

const logger = createBackendLogger('entries/create');

class RevokedTicketError extends Error {}

function categoryRejection(
	category: { mediaType: MediaType } | undefined,
	previewId: string | undefined
): string | null {
	if (category == null) return 'Category not available for this event';
	if (isPreviewMissing(previewId, category.mediaType)) return 'A Preview is required';
	return null;
}

export const load = (async ({ locals }) => {
	if (!isAuthenticated(locals) || locals.user == null) {
		logger.warn('Unauthorized access attempt to entry creation page');
		throw redirect(StatusCodes.TEMPORARY_REDIRECT, '/login?redirect=/entries/create');
	}

	if (!isEmailVerified(locals)) {
		logger.warn(`Unverified user ${locals.user.id} attempted to access entry creation page`);
		throw redirect(StatusCodes.TEMPORARY_REDIRECT, '/verify-email');
	}

	logger.info('Loading entry creation page', { userId: locals.user.id });

	const form = await superValidate(zod4(createEntrySchema));
	const now = new Date();

	const userId = locals.user.id;
	const [openEvents, userTickets, userEntries, activeNotice] = await Promise.all([
		db.query.events.findMany({
			where: submissionWindowOpen(now),
			with: { eventCategories: { with: { category: true, rules: true } }, rules: true }
		}),
		db.query.tickets.findMany({ where: eq(tickets.userId, userId) }),
		db.query.entries.findMany({ where: eq(entries.userId, userId) }),
		getActiveNotice('submit')
	]);

	const submittableEvents = openEvents.filter((event) => {
		const decision = decideSubmissionTicket({
			ticketRequired: event.ticketRequired,
			existingTicket: userTickets.find((t) => t.eventId === event.id)
		});
		return decision.kind === 'use_existing' || decision.kind === 'issue';
	});

	const events = submittableEvents.map((event) => {
		const mappedCategories = event.eventCategories.map((ce) => ({
			...ce.category,
			rules: ce.rules.map((r) => r.text),
			isDisabled: userEntries.some((s) => s.eventId === event.id && s.categoryId === ce.category.id)
		}));

		return {
			categories: mappedCategories,
			description: event.description,
			eventId: event.id,
			name: event.name,
			submissionsCloseAt: event.submissionsCloseAt,
			submissionsOpenAt: event.submissionsOpenAt,
			votingCloseAt: event.votingCloseAt,
			votingOpenAt: event.votingOpenAt,
			rules: event.rules.map((r) => r.text)
		};
	});

	const title = { text: 'Submit entry' };
	const notice =
		activeNotice == null ? null : { level: activeNotice.level, message: activeNotice.message };
	return {
		form,
		events,
		notice,
		title
	};
}) satisfies PageServerLoad;

export const actions = {
	default: async ({ request, locals }) => {
		if (!locals.user || !locals.session) {
			logger.warn('Unauthorized submission attempt');
			throw redirect(StatusCodes.MOVED_TEMPORARILY, '/login?redirect=/entries/create');
		}

		if (!isEmailVerified(locals)) {
			logger.warn(`Unverified user ${locals.user.id} attempted to submit entry`);
			return fail(StatusCodes.FORBIDDEN, { error: 'Email verification required' });
		}

		logger.info('Processing entry submission', { userId: locals.user.id });
		const { user } = locals;
		const form = await superValidate(request, zod4(createEntrySchema));

		if (!form.valid) {
			logger.warn('Invalid form submission', {
				userId: locals.user.id,
				errors: form.errors
			});
			return fail(StatusCodes.BAD_REQUEST, { form });
		}

		const event = await db.query.events.findFirst({
			where: eq(eventsTable.id, form.data.eventId),
			with: { eventCategories: { with: { category: true } } }
		});
		const existingTicket = await db.query.tickets.findFirst({
			where: and(eq(tickets.userId, user.id), eq(tickets.eventId, form.data.eventId))
		});

		const now = new Date();
		if (event == null || !isSubmissionOpen(event, now)) {
			logger.warn('Submission attempt outside submission window', {
				userId: user.id,
				eventId: form.data.eventId
			});
			return error(StatusCodes.FORBIDDEN, { message: 'Submissions are not open for this event' });
		}

		const decision = decideSubmissionTicket({
			ticketRequired: event.ticketRequired,
			existingTicket
		});
		if (decision.kind === 'reject_revoked') {
			logger.warn('Submission attempt with revoked ticket', {
				userId: user.id,
				eventId: form.data.eventId
			});
			return error(StatusCodes.FORBIDDEN, { message: REVOKED_TICKET_READD_ERROR });
		}
		if (decision.kind === 'reject_missing') {
			logger.warn('Submission attempt without valid ticket', {
				userId: user.id,
				eventId: form.data.eventId
			});
			return error(StatusCodes.FORBIDDEN, {
				message: 'User does not have a ticket for this event'
			});
		}

		const existingEntry = await db.query.entries.findFirst({
			where: and(
				eq(entries.userId, user.id),
				eq(entries.eventId, form.data.eventId),
				eq(entries.categoryId, form.data.categoryId)
			)
		});
		if (existingEntry != null) {
			logger.warn('Duplicate submission attempt', {
				userId: locals.user.id,
				eventId: form.data.eventId,
				categoryId: form.data.categoryId
			});
			return error(StatusCodes.FORBIDDEN, { message: 'User already submitted to this category' });
		}

		const category = event.eventCategories.find(
			(ce) => ce.category.id === form.data.categoryId
		)?.category;
		const categoryError = categoryRejection(category, form.data.previewId);
		if (categoryError != null) {
			return error(StatusCodes.BAD_REQUEST, { message: categoryError });
		}

		await assertValidRecording(form.data.recordingId, category?.mediaType);

		// TODO Get checksum from blob storage

		let id: string | undefined;
		try {
			const result = await db.transaction(async (tx) => {
				let ticketId: string;
				if (decision.kind === 'issue') {
					const [issued] = await tx
						.insert(tickets)
						.values({ userId: user.id, eventId: form.data.eventId, origin: 'issue' })
						.onConflictDoNothing({ target: [tickets.userId, tickets.eventId] })
						.returning({ id: tickets.id });
					if (issued != null) {
						ticketId = issued.id;
						logger.info('Issued ticket on first submission', {
							userId: user.id,
							eventId: form.data.eventId
						});
					} else {
						const concurrentTicket = await tx.query.tickets.findFirst({
							where: and(eq(tickets.userId, user.id), eq(tickets.eventId, form.data.eventId))
						});
						const retried = decideSubmissionTicket({
							ticketRequired: event.ticketRequired,
							existingTicket: concurrentTicket
						});
						if (retried.kind !== 'use_existing') throw new RevokedTicketError();
						ticketId = retried.ticketId;
					}
				} else {
					ticketId = decision.ticketId;
				}
				const [inserted] = await tx
					.insert(entries)
					.values({
						...form.data,
						userId: user.id,
						ticketId,
						status: 'pending',
						mediaId: form.data.mediaId,
						thumbnailId: form.data.thumbnailId,
						previewId: form.data.previewId,
						proofId: form.data.proofId,
						recordingId: form.data.recordingId,
						license: form.data.license
					})
					.returning();
				return inserted;
			});
			id = result?.id;
			logger.info('Entry created successfully', {
				userId: locals.user.id,
				entryId: id,
				eventId: form.data.eventId,
				categoryId: form.data.categoryId
			});
		} catch (err) {
			if (err instanceof RevokedTicketError) {
				return error(StatusCodes.FORBIDDEN, { message: REVOKED_TICKET_READD_ERROR });
			}
			logger.error('Failed to create entry', {
				userId: locals.user.id,
				error: err,
				formData: form.data
			});
			return error(StatusCodes.INTERNAL_SERVER_ERROR, { message: 'Failed to create entry' });
		}
		if (id != null) {
			throw redirect(StatusCodes.SEE_OTHER, `/entries/${id}`);
		}

		// TODO Remove permissions from blob store
		return message(form, { text: 'Form posted successfully!', status: 'success' });
	}
} satisfies Actions;
