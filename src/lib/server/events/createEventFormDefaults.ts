import type { CreateEventSchema } from '#lib/schemas/eventSchema';
import { mapRulesToLockedFormRules } from '#lib/server/events/mapEventRulesToForm';

type EventCategoryWithRules = {
	categoryId: number;
	category: { id: number; name: string } | null;
	rules: { text: string }[];
};

type EventForDuplicateForm = {
	name: string;
	tagline: string;
	description: string;
	ticketRequired: boolean;
	venueNetwork: string[];
	rules: { text: string }[];
	eventCategories: EventCategoryWithRules[];
};

function getDefaultCreateEventDateValues() {
	return {
		submissionsOpenAt: new Date(),
		submissionsCloseAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
		votingOpenAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
		votingCloseAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
	};
}

export function getDefaultCreateEventInitialValues(): CreateEventSchema {
	return {
		name: '',
		tagline: '',
		description: '',
		ticketRequired: true,
		venueNetwork: [],
		...getDefaultCreateEventDateValues(),
		categories: [],
		rules: []
	};
}

export function mapEventToDuplicateCreateEventSchema(
	event: EventForDuplicateForm,
	validCategoryIds: Set<number>
): CreateEventSchema {
	return {
		name: `${event.name} (copy)`,
		tagline: event.tagline,
		description: event.description,
		ticketRequired: event.ticketRequired,
		venueNetwork: [...event.venueNetwork],
		...getDefaultCreateEventDateValues(),
		rules: mapRulesToLockedFormRules(event.rules),
		categories: event.eventCategories
			.filter((ec) => ec.category != null && validCategoryIds.has(ec.categoryId))
			.map((category) => ({
				categoryId: category.categoryId,
				rules: mapRulesToLockedFormRules(category.rules)
			}))
	};
}
