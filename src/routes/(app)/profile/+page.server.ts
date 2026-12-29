import { db } from '#lib/server/db';
import users from '#lib/server/db/schema/user';
import { fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { message, setError, superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { PageServerLoad } from './$types';
import tickets from '#lib/server/db/schema/ticket';
import events from '#lib/server/db/schema/event';
import { submissionWindowOpen } from '#lib/server/events/submissionWindow';
import { api as ticketClient } from '#lib/server/services/ticket';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { StatusCodes } from 'http-status-codes';
import { authCheck, isEmailVerified } from '../utils';
import { updateUserSchema } from '#lib/schemas/user';
import { z } from 'zod/v4';
import {
	activeTicket,
	decideAddTicketAction,
	getAddTicketRejectionMessage
} from '#lib/server/tickets';
import { isValidTicketRef, resolveTicketEvent } from '#lib/server/tickets/resolveTicketEvent';

const ticketSchema = z.object({ id: z.string().min(1).max(255) });

export const load = (async ({ locals }) => {
	authCheck(locals, '/login');

	if (!locals.user) {
		return redirect(StatusCodes.TEMPORARY_REDIRECT, '/login');
	}

	const userData = await db.query.users.findFirst({
		where: eq(users.id, locals.user.id),
		with: {
			avatar: { columns: { url: true } },
			accounts: { columns: { provider: true, providerAccountId: true } },
			tickets: {
				columns: { id: true, code: true },
				where: activeTicket,
				with: {
					event: {
						columns: {
							id: true,
							name: true
						}
					}
				}
			}
		}
	});

	if (!userData) {
		return redirect(StatusCodes.TEMPORARY_REDIRECT, '/login');
	}

	const userForm = await superValidate(
		{
			username: userData.username,
			email: userData.email,
			avatarId: userData.avatarId
		},
		zod4(updateUserSchema)
	);

	const activeTickets = userData.tickets.map((t) => ({
		id: t.id,
		code: t.code,
		event: t.event
	}));

	const ticketlessOpenEvents = await db.query.events.findMany({
		where: and(eq(events.ticketRequired, false), submissionWindowOpen(new Date())),
		columns: { id: true, name: true }
	});
	const heldEventIds = new Set(
		(
			await db.query.tickets.findMany({
				where: eq(tickets.userId, locals.user.id),
				columns: { eventId: true }
			})
		).map((t) => t.eventId)
	);
	const noTicketEvents = ticketlessOpenEvents.filter((e) => !heldEventIds.has(e.id));

	const ticketForm = await superValidate<Infer<typeof ticketSchema>, SuperFormMessage>(
		zod4(ticketSchema)
	);

	return {
		ticketForm,
		accounts: userData.accounts,
		tickets: activeTickets,
		noTicketEvents,
		userForm,
		user: {
			emailVerifiedAt: userData.emailVerifiedAt,
			avatar: userData.avatar,
			username: userData.username,
			role: userData.role
		}
	};
}) satisfies PageServerLoad;

export const actions = {
	updateUser: async ({ request, locals }) => {
		if (!locals.user || !locals.session) {
			return redirect(StatusCodes.TEMPORARY_REDIRECT, '/login');
		}

		// TODO Have a second think about whether to require email verification for this action
		// if (!isEmailVerified(locals)) {
		// 	const form = await superValidate(request, zod4(updateUserSchema));
		// 	return fail(StatusCodes.FORBIDDEN, {
		// 		form,
		// 		error: 'Email verification required'
		// 	});
		// }

		const form = await superValidate(request, zod4(updateUserSchema));
		if (!form.valid) {
			return fail(400, { form });
		}

		const existingUsername = await db.query.users.findFirst({
			where: eq(users.username, form.data.username ?? '')
		});

		if (existingUsername && existingUsername.id !== locals.user.id) {
			return setError(form, 'username', 'Username unavailable.');
		}

		// TODO Allow user to update email
		// if (await db.query.users.findFirst({ where: eq(users.email, form.data.email ?? '') })) {
		// 	return setError(form, 'email', 'Email unavailable.');
		// }

		try {
			await db.update(users).set(form.data).where(eq(users.id, locals.user.id));
			return message(form, { status: 'success', text: 'Profile updated successfully!' });
		} catch (error) {
			console.error('Error updating user', error);
			return message(form, { status: 'error', text: 'Error updating user.' });
		}
	},

	addTicket: async ({ request, locals }) => {
		if (!locals.user || !locals.session) {
			return redirect(StatusCodes.TEMPORARY_REDIRECT, '/login');
		}

		const ticketForm = await superValidate<Infer<typeof ticketSchema>, SuperFormMessage>(
			request,
			zod4(ticketSchema)
		);

		if (!isEmailVerified(locals)) {
			return fail(StatusCodes.FORBIDDEN, {
				ticketForm,
				error: 'Email verification required'
			});
		}

		if (!ticketForm.valid) return fail(400, { ticketForm });

		const validatedTicket = await ticketClient.validate(ticketForm.data.id ?? '');
		if (!isValidTicketRef(validatedTicket)) {
			return setError(ticketForm, 'id', 'Ticket is invalid.');
		}

		const event = await resolveTicketEvent(validatedTicket!);
		if (!event) {
			return setError(ticketForm, 'id', 'Ticket is invalid.');
		}

		const existing = await db.query.tickets.findFirst({
			where: and(eq(tickets.userId, locals.user.id), eq(tickets.eventId, event.id)),
			columns: { id: true, status: true, origin: true }
		});
		const decision = decideAddTicketAction(existing);
		const conflictMessage = getAddTicketRejectionMessage(decision);
		if (conflictMessage) {
			return setError(ticketForm, 'id', conflictMessage);
		}

		try {
			if (decision.kind === 'upgrade') {
				await db
					.update(tickets)
					.set({ code: validatedTicket!.id, origin: 'booking' })
					.where(eq(tickets.id, decision.ticketId));
			} else {
				await db.insert(tickets).values({
					code: validatedTicket!.id,
					userId: locals.user.id,
					eventId: event.id,
					origin: 'booking'
				});
			}
		} catch (error) {
			console.error('Error adding ticket', error);
			return setError(ticketForm, 'id', "You've already added a ticket for this event.");
		}

		return message(ticketForm, { status: 'success', text: 'Ticket added successfully!' });
	}
};
