import { describe, expect, it } from 'vitest';
import entries from './data/entries.json';
import { staticFileSize } from './staticFileSize';

describe('seeded entry files', () => {
	const urls = [...new Set(entries.flatMap((e) => [e.media.url, e.thumbnail?.url]))].filter(
		(url): url is string => Boolean(url)
	);

	it.each(urls)('%s exists in static/ and is not empty', (url) => {
		expect(staticFileSize(url)).toBeGreaterThan(0);
	});
});
