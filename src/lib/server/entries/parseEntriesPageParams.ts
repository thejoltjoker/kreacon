export function parseEntriesPageParams(url: URL, perPage = 8) {
	return {
		sortBy: url.searchParams.get('sortBy') ?? 'newest',
		page: Number(url.searchParams.get('page') ?? '1'),
		perPage
	};
}
