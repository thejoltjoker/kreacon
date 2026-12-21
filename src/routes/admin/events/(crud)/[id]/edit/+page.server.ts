import db from '#lib/server/db';
import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import kebabCase from 'lodash/kebabCase';
import { zod4 } from 'sveltekit-superforms/adapters';
import { message, superValidate } from 'sveltekit-superforms/server';
import { createEventSchema, type CreateEventSchema } from '#lib/schemas/eventSchema';
import { applyEventCategoryPlan } from '#lib/server/events/applyEventCategoryPlan';
import { mapRulesToLockedFormRules } from '#lib/server/events/mapEventRulesToForm';
import {
	eventCategoryRemovalStatuses,
	planEventCategoryChange
} from '#lib/events/planEventCategoryChange';
import { entries, events } from '#lib/server/db/schema';
import { adminCheck } from '../../../../utils';
import type { Actions, PageServerLoad } from './$types';

const entryCountsByCategoryId = (eventEntries: { categoryId: number }[]) => {
	const counts = new Map<number, number>();
	for (const entry of eventEntries) {
		counts.set(entry.categoryId, (counts.get(entry.categoryId) ?? 0) + 1);
	}
	return counts;
};

export const load = (async ({ params, locals }) => {
	adminCheck(locals);
	const id = Number(params.id);
	const data = await db.query.events.findFirst({
		where: eq(events.id, id),
		with: {
			rules: true,
			eventCategories: { with: { category: true, rules: true } }
		}
	});
	const categories = await db.query.categories.findMany({
		columns: {
			id: true,
			name: true
		},
		orderBy: (table, { asc }) => [asc(table.name)]
	});
	if (data == null) {
		return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	}
	const eventEntries = await db.query.entries.findMany({
		where: eq(entries.eventId, id),
		columns: { categoryId: true }
	});
	const counts = entryCountsByCategoryId(eventEntries);
	const currentCategories = data.eventCategories.map((category) => ({
		categoryId: category.categoryId,
		entryCount: counts.get(category.categoryId) ?? 0
	}));
	const formData: CreateEventSchema = {
		...data,
		rules: mapRulesToLockedFormRules(data.rules),
		categories: data.eventCategories.map((category) => ({
			categoryId: category.categoryId,
			rules: mapRulesToLockedFormRules(category.rules)
		}))
	};

	const form = await superValidate(formData, zod4(createEventSchema), { id: 'edit-event-form' });
	return {
		form,
		categories,
		categoryRemoval: eventCategoryRemovalStatuses({
			submissionsOpenAt: data.submissionsOpenAt,
			currentCategories,
			now: new Date()
		})
	};
}) satisfies PageServerLoad;

const generateUniqueSlug = async (
	baseName: string,
	eventId: number,
	maxAttempts = 5
): Promise<string> => {
	const slug = kebabCase(baseName);
	let attempt = 0;

	while (attempt < maxAttempts) {
		const suffix = attempt > 0 ? `-${Math.floor(Math.random() * 10000)}` : '';
		const candidateSlug = `${slug}${suffix}`;

		const existingEvent = await db.query.events.findFirst({
			where: eq(events.slug, candidateSlug)
		});

		if (!existingEvent || existingEvent.id === eventId) {
			return candidateSlug;
		}

		attempt++;
	}

	return `${slug}-${Date.now()}`;
};

const blockedRemovalMessage = (reason: 'started' | 'entries', categoryNames: string[]) => {
	const names = categoryNames.join(', ');
	if (reason === 'started') {
		return `Cannot remove Categories from an Event that has Started: ${names}`;
	}
	return `Cannot remove Categories that have Entries: ${names}`;
};

export const actions = {
	default: async ({ request, params }) => {
		const eventId = Number(params.id);
		const form = await superValidate(request, zod4(createEventSchema), {
			id: 'edit-event-form'
		});

		if (!form.valid) {
			return fail(StatusCodes.BAD_REQUEST, { form });
		}

		const slug = await generateUniqueSlug(form.data.name, eventId);

		const result = await db.transaction(async (trx) => {
			const event = await trx.query.events.findFirst({
				where: eq(events.id, eventId),
				with: {
					eventCategories: { with: { category: true } }
				}
			});

			if (event == null) {
				return { kind: 'missing' as const };
			}

			const eventEntries = await trx.query.entries.findMany({
				where: eq(entries.eventId, eventId),
				columns: { categoryId: true }
			});
			const counts = entryCountsByCategoryId(eventEntries);
			const currentCategories = event.eventCategories.map((category) => ({
				categoryId: category.categoryId,
				entryCount: counts.get(category.categoryId) ?? 0
			}));
			const requestedCategoryIds = form.data.categories
				.map((category) => category.categoryId)
				.filter((categoryId) => categoryId > 0);

			const plan = planEventCategoryChange({
				submissionsOpenAt: event.submissionsOpenAt,
				currentCategories,
				requestedCategoryIds,
				now: new Date()
			});

			if (!plan.allowed) {
				const names = plan.categories.map((blockedCategory) => {
					const stored = event.eventCategories.find(
						(eventCategory) => eventCategory.categoryId === blockedCategory.categoryId
					);
					return stored?.category?.name ?? String(blockedCategory.categoryId);
				});
				return { kind: 'blocked' as const, reason: plan.reason, names };
			}

			await trx
				.update(events)
				.set({ ...form.data, slug })
				.where(eq(events.id, eventId));

			await applyEventCategoryPlan(
				trx,
				eventId,
				plan,
				event.eventCategories,
				form.data.categories,
				form.data.rules
			);

			return { kind: 'saved' as const };
		});

		if (result.kind === 'missing') {
			return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
		}

		if (result.kind === 'blocked') {
			return message(
				form,
				{ status: 'error', text: blockedRemovalMessage(result.reason, result.names) },
				{ status: StatusCodes.BAD_REQUEST }
			);
		}

		redirect(StatusCodes.TEMPORARY_REDIRECT, `/admin/events`);
	}
} satisfies Actions;
