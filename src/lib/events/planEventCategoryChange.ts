export type CategoryRemovalBlockedReason = 'started' | 'entries';

type EventCategoryForChange = {
	categoryId: number;
	entryCount: number;
};

type EventCategoryChangeInput = {
	submissionsOpenAt: Date;
	currentCategories: EventCategoryForChange[];
	requestedCategoryIds: number[];
	now: Date;
};

export type PlanEventCategoryChangeResult =
	| {
			allowed: true;
			toRemove: EventCategoryForChange[];
			toAdd: number[];
	  }
	| {
			allowed: false;
			reason: CategoryRemovalBlockedReason;
			categories: EventCategoryForChange[];
	  };

export function planEventCategoryChange(
	input: EventCategoryChangeInput
): PlanEventCategoryChangeResult {
	const requested = new Set(input.requestedCategoryIds.filter((id) => id > 0));
	const currentIds = new Set(input.currentCategories.map((category) => category.categoryId));
	const toRemove = input.currentCategories.filter(
		(category) => !requested.has(category.categoryId)
	);
	const toAdd = [...requested].filter((categoryId) => !currentIds.has(categoryId));

	if (toRemove.length === 0) {
		return { allowed: true, toRemove, toAdd };
	}

	if (input.now.getTime() >= input.submissionsOpenAt.getTime()) {
		return { allowed: false, reason: 'started', categories: toRemove };
	}

	const withEntries = toRemove.filter((category) => category.entryCount > 0);
	if (withEntries.length > 0) {
		return { allowed: false, reason: 'entries', categories: withEntries };
	}

	return { allowed: true, toRemove, toAdd };
}

export type CategoryRemovalStatus =
	| { categoryId: number; allowed: true }
	| { categoryId: number; allowed: false; reason: CategoryRemovalBlockedReason };

export function eventCategoryRemovalStatuses(input: {
	submissionsOpenAt: Date;
	currentCategories: EventCategoryForChange[];
	now: Date;
}): CategoryRemovalStatus[] {
	return input.currentCategories.map((category) => {
		const requestedCategoryIds = input.currentCategories
			.filter((other) => other.categoryId !== category.categoryId)
			.map((other) => other.categoryId);
		const plan = planEventCategoryChange({
			submissionsOpenAt: input.submissionsOpenAt,
			currentCategories: input.currentCategories,
			requestedCategoryIds,
			now: input.now
		});
		if (plan.allowed) {
			return { categoryId: category.categoryId, allowed: true };
		}
		return { categoryId: category.categoryId, allowed: false, reason: plan.reason };
	});
}

export function repeatedCategoryIds(requestedCategoryIds: number[]): number[] {
	const seen = new Set<number>();
	const repeated = new Set<number>();
	for (const categoryId of requestedCategoryIds) {
		if (categoryId <= 0) continue;
		if (seen.has(categoryId)) repeated.add(categoryId);
		seen.add(categoryId);
	}
	return [...repeated];
}
