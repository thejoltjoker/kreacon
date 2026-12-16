import db from '#lib/server/db';
import { activeTicket } from '#lib/server/tickets';
import type { PageServerLoad } from './$types';

export const load = (async () => {
	const events = await db.query.events.findMany({
		with: {
			eventCategories: { columns: { id: true } },
			tickets: { columns: { id: true }, where: activeTicket }
		}
	});
	return {
		events: events.map(({ tickets, ...event }) => ({
			...event,
			participants: tickets.length
		}))
	};
}) satisfies PageServerLoad;
