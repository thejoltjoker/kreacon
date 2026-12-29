import { error, redirect } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';

export const isAuthenticated = (locals: App.Locals) =>
	locals.user != null && locals.session != null;

export const isEmailVerified = (locals: App.Locals) => locals.user?.emailVerifiedAt != null;

export const authCheck = (locals: App.Locals, redirectUrl: string = '/') => {
	if (!isAuthenticated(locals)) {
		throw redirect(StatusCodes.MOVED_TEMPORARILY, redirectUrl);
	}
};

export const requireVerifiedUser = (locals: App.Locals) => {
	if (!isAuthenticated(locals) || !locals.user) {
		throw error(StatusCodes.UNAUTHORIZED, 'Not signed in');
	}
	if (!isEmailVerified(locals)) {
		throw error(StatusCodes.FORBIDDEN, 'Email verification required');
	}
	return locals.user;
};
