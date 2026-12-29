import type { ResultsViewer } from '#lib/results/resultsPublication';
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
