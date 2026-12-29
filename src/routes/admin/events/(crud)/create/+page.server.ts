import db from '#lib/server/db';
import { invalidateRunningEvents } from '#lib/server/checkIn/runCheckIn';
import events from '#lib/server/db/schema/event';
import {
	getDefaultCreateEventInitialValues,
	mapEventToDuplicateCreateEventSchema
} from '#lib/server/events/createEventFormDefaults';
import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import kebabCase from 'lodash/kebabCase';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { PageServerLoad } from './$types';
import { StatusCodes } from 'http-status-codes';
import { eventCategories, rules, screenings } from '#lib/server/db/schema';
import { duplicateScreeningTimings } from '#lib/screening/screeningSettings';
import { createEventSchema } from '#lib/schemas/eventSchema';
import { adminCheck } from '../../../utils';

async function findDuplicateSourceScreening(tx: Pick<typeof db, 'query'>, from: string | null) {
	const fromId = Number(from);
	if (from == null || !Number.isInteger(fromId) || fromId <= 0) return null;
	return (
		(await tx.query.screenings.findFirst({
			where: (table, { eq }) => eq(table.eventId, fromId)
		})) ?? null
	);
}

export const load = (async ({ locals, url, getClientAddress }) => {
	adminCheck(locals);
	const categories = await db.query.categories.findMany({
		columns: {
			id: true,
			name: true
		},
		orderBy: (table, { asc }) => [asc(table.name)]
	});
	const validCategoryIds = new Set(categories.map((category) => category.id));

	let initialValues = getDefaultCreateEventInitialValues();

	const fromParam = url.searchParams.get('from');
	if (fromParam != null) {
		const fromId = Number(fromParam);
		if (Number.isInteger(fromId) && fromId > 0) {
			const sourceEvent = await db.query.events.findFirst({
				where: eq(events.id, fromId),
				with: {
					rules: true,
					eventCategories: { with: { category: true, rules: true } }
				}
			});
			if (sourceEvent != null) {
				initialValues = mapEventToDuplicateCreateEventSchema(sourceEvent, validCategoryIds);
			}
		}
	}

	const form = await superValidate(initialValues, zod4(createEventSchema), {
		id: 'create-event-form'
	});
	return { form, categories, clientAddress: getClientAddress() };
}) satisfies PageServerLoad;

export const actions = {
	default: async ({ request, url }) => {
		const form = await superValidate(request, zod4(createEventSchema), {
			id: 'create-event-form'
		});

		if (!form.valid) {
			return fail(400, { form });
		}

		let slug = kebabCase(form.data.name);
		const existingEvent = await db.query.events.findFirst({
			where: eq(events.slug, slug)
		});

		if (existingEvent) {
			slug = `${slug}-${Math.floor(Math.random() * 10000)}`;
		}

		await db.transaction(async (trx) => {
			const [event] = await trx
				.insert(events)
				.values({ ...form.data, slug })
				.returning();

			const eventCategoriesData = form.data.categories
				.map((category) => ({
					eventId: event.id,
					categoryId: category.categoryId
				}))
				.filter((category) => category.categoryId > 0);

			const insertedEventCategories =
				eventCategoriesData.length > 0
					? await trx.insert(eventCategories).values(eventCategoriesData).returning()
					: [];

			const allRules = [
				// General event rules
				...(form.data.rules ?? [])
					.filter((rule) => rule.text.length > 0)
					.map((rule) => ({
						text: rule.text,
						eventId: event.id
					})),
				// Category-specific rules
				...(form.data.categories ?? []).flatMap((category) =>
					(category.rules ?? [])
						.filter((rule) => rule.text.length > 0)
						.map((rule) => ({
							text: rule.text,
							categoryId: insertedEventCategories.find((e) => e.categoryId === category.categoryId)
								?.id
						}))
				)
			];

			if (allRules.length > 0) {
				await trx.insert(rules).values(allRules);
			}

			const sourceScreening = await findDuplicateSourceScreening(trx, url.searchParams.get('from'));
			if (sourceScreening != null) {
				await trx.insert(screenings).values({
					eventId: event.id,
					seed: event.id,
					...duplicateScreeningTimings(sourceScreening)
				});
			}

			return { event, insertedEventCategories };
		});

		invalidateRunningEvents();
		redirect(StatusCodes.TEMPORARY_REDIRECT, `/admin/events`);
	}
};
