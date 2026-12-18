import { page } from '$app/state';

type MockPageOptions = {
	url?: string;
	data?: Record<string, unknown>;
};

export const mockPage =
	({ url = '/', data = {} }: MockPageOptions = {}) =>
	() => {
		Object.assign(page, { url: new URL(url, 'http://localhost'), data });
	};
