import { SvelteURLSearchParams } from 'svelte/reactivity';

export function ticketStatusSearchParams(
	currentSearch: string,
	status: string
): SvelteURLSearchParams {
	const params = new SvelteURLSearchParams(currentSearch);
	if (status && status !== 'all') params.set('status', status);
	else params.delete('status');
	params.delete('page');
	return params;
}

export function ticketOriginSearchParams(
	currentSearch: string,
	origin: string
): SvelteURLSearchParams {
	const params = new SvelteURLSearchParams(currentSearch);
	if (origin && origin !== 'all') params.set('origin', origin);
	else params.delete('origin');
	params.delete('page');
	return params;
}

export function adminTicketsHref(params: SvelteURLSearchParams): string {
	const query = params.toString();
	return query ? `/admin/tickets?${query}` : '/admin/tickets';
}
