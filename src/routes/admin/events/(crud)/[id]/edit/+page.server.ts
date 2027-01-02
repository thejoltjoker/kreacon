import { invalidateRunningEvents } from '#lib/server/checkIn/runCheckIn';
import db from '#lib/server/db';
import { error, fail, redirect } from '@sveltejs/kit';
import { eq, inArray } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import kebabCase from 'lodash/kebabCase';
import { zod4 } from 'sveltekit-superforms/adapters';
import { message, superValidate } from 'sveltekit-superforms/server';
import { createEventSchema, type CreateEventSchema } from '#lib/schemas/eventSchema';
import { applyEventCategoryPlan } from '#lib/server/events/applyEventCategoryPlan';
import { eventCategoriesWithEntryCounts } from '#lib/server/events/eventCategoriesWithEntryCounts';
import { replaceEventRules } from '#lib/server/events/replaceEventRules';
import { mapRulesToLockedFormRules } from '#lib/server/events/mapEventRulesToForm';
import {
	eventCategoryRemovalStatuses,
	planEventCategoryChange,
	repeatedCategoryIds,
	type CategoryRemovalBlockedReason
} from '#lib/events/planEventCategoryChange';
import { categories, events } from '#lib/server/db/schema';
import { adminCheck } from '../../../../utils';
import type { Actions, PageServerLoad } from './$types';

export const load = (async ({ params, locals, getClientAddress }) => {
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
	const currentCategories = await eventCategoriesWithEntryCounts(db, id, data.eventCategories);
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
		clientAddress: getClientAddress(),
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

const blockedRemovalMessages: Record<CategoryRemovalBlockedReason, string> = {
	started: 'Cannot remove Categories from an Event that has Started',
	entries: 'Cannot remove Categories that have Entries'
};

const REPEATED_CATEGORY_MESSAGE = 'Each Category can only be added to an Event once';

const formatCategoryNames = (
	categoryIds: number[],
	knownCategories: { id: number; name: string }[]
) =>
	categoryIds
		.map(
			(categoryId) =>
				knownCategories.find((category) => category.id === categoryId)?.name ?? String(categoryId)
		)
		.join(', ');

export const actions = {
	default: async ({ request, params }) => {
		const eventId = Number(params.id);
		const form = await superValidate(request, zod4(createEventSchema), {
			id: 'edit-event-form'
		});

		if (!form.valid) {
			return fail(StatusCodes.BAD_REQUEST, { form });
		}

		const requestedCategoryIds = form.data.categories.map((category) => category.categoryId);
		const repeated = repeatedCategoryIds(requestedCategoryIds);
		if (repeated.length > 0) {
			const knownCategories = await db.query.categories.findMany({
				columns: { id: true, name: true },
				where: inArray(categories.id, repeated)
			});
			return message(
				form,
				{
					status: 'error',
					text: `${REPEATED_CATEGORY_MESSAGE}: ${formatCategoryNames(repeated, knownCategories)}`
				},
				{ status: StatusCodes.BAD_REQUEST }
			);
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

			const currentCategories = await eventCategoriesWithEntryCounts(
				trx,
				eventId,
				event.eventCategories
			);

			const plan = planEventCategoryChange({
				submissionsOpenAt: event.submissionsOpenAt,
				currentCategories,
				requestedCategoryIds,
				now: new Date()
			});

			if (!plan.allowed) {
				const categoryNamesText = formatCategoryNames(
					plan.categories.map((blockedCategory) => blockedCategory.categoryId),
					event.eventCategories.map((eventCategory) => eventCategory.category)
				);
				return { kind: 'blocked' as const, reason: plan.reason, categoryNamesText };
			}

			await trx
				.update(events)
				.set({ ...form.data, slug })
				.where(eq(events.id, eventId));

			await replaceEventRules(trx, eventId, form.data.rules);
			await applyEventCategoryPlan(trx, {
				eventId,
				plan,
				storedEventCategories: event.eventCategories,
				formCategories: form.data.categories
			});

			return { kind: 'saved' as const };
		});

		if (result.kind === 'missing') {
			return error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
		}

		if (result.kind === 'blocked') {
			return message(
				form,
				{
					status: 'error',
					text: `${blockedRemovalMessages[result.reason]}: ${result.categoryNamesText}`
				},
				{ status: StatusCodes.BAD_REQUEST }
			);
		}

		invalidateRunningEvents();
		redirect(StatusCodes.TEMPORARY_REDIRECT, `/admin/events`);
	}
} satisfies Actions;
