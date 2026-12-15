import { sql, type SQL } from 'drizzle-orm';

type OrderHelpers = {
	asc: (column: unknown) => SQL;
	desc: (column: unknown) => SQL;
};

type Sortable = {
	createdAt: unknown;
};

export function entrySortOrder(sortBy: string, items: Sortable, helpers: OrderHelpers) {
	switch (sortBy) {
		case 'oldest':
			return helpers.asc(items.createdAt);
		case 'random':
			return sql`random()`;
		case 'newest':
		default:
			return helpers.desc(items.createdAt);
	}
}
