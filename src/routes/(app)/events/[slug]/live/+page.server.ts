import { loadCompanion } from '#lib/server/live/loadCompanion';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { error } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod/v4';
import type { PageServerLoad } from './$types';

const ticketSchema = z.object({ id: z.string().min(1).max(255) });

export const load = (async ({ params, locals }) => {
	const companion = await loadCompanion(params.slug, locals.user);
	if (!companion) throw error(StatusCodes.NOT_FOUND, 'Event not found');
	const ticketForm = await superValidate<Infer<typeof ticketSchema>, SuperFormMessage>(
		zod4(ticketSchema)
	);
	return { ...companion, ticketForm, title: { text: companion.event.name, href: '/events' } };
}) satisfies PageServerLoad;
