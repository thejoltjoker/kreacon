import { sql, type SQL } from 'drizzle-orm';

type OrderHelpers = {
	// Drizzle relational helpers use narrower column params; `any` avoids contravariance clashes.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	asc: (column: any) => unknown;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	desc: (column: any) => unknown;
};

type Sortable = {
	createdAt: unknown;
};

export function entrySortOrder(sortBy: string, items: Sortable, helpers: OrderHelpers): SQL {
	switch (sortBy) {
		case 'oldest':
			return helpers.asc(items.createdAt) as SQL;
		case 'random':
			return sql`random()`;
		case 'newest':
		default:
			return helpers.desc(items.createdAt) as SQL;
	}
}
