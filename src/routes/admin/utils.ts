import type { ResultsViewer } from '#lib/results/resultsPublication';
import db from '#lib/server/db';
import { error } from '@sveltejs/kit';
import { getReasonPhrase, StatusCodes } from 'http-status-codes';

const isAdmin = (locals: App.Locals) =>
	locals.user != null &&
	locals.session != null &&
	(locals.user.role === 'admin' || locals.user.role === 'superadmin');

export const adminCheck = (locals: App.Locals) => {
	if (locals.user == null || locals.session == null) {
		throw error(StatusCodes.UNAUTHORIZED, getReasonPhrase(StatusCodes.UNAUTHORIZED));
	}
	if (locals.user.role !== 'admin' && locals.user.role !== 'superadmin') {
		throw error(StatusCodes.FORBIDDEN, getReasonPhrase(StatusCodes.FORBIDDEN));
	}
};

export const resultsViewer = (locals: App.Locals): ResultsViewer => ({ isAdmin: isAdmin(locals) });

export const findAdminEventSlug = async (locals: App.Locals, idParam: string) => {
	adminCheck(locals);
	const eventId = Number(idParam);
	const event = Number.isInteger(eventId)
		? await db.query.events.findFirst({
				columns: { slug: true },
				where: (table, { eq }) => eq(table.id, eventId)
			})
		: undefined;
	if (event == null) throw error(StatusCodes.NOT_FOUND, { message: 'Event not found' });
	return event.slug;
};
