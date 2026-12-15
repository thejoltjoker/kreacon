import { describe, expect, it, vi } from 'vitest';
import { entrySortOrder } from './entrySort';

describe('entrySortOrder', () => {
	const items = { createdAt: 'created_at' };
	const asc = vi.fn((col) => ({ asc: col }));
	const desc = vi.fn((col) => ({ desc: col }));

	it('orders by oldest, newest, random, and default', () => {
		expect(entrySortOrder('oldest', items, { asc, desc })).toEqual({ asc: 'created_at' });
		expect(entrySortOrder('newest', items, { asc, desc })).toEqual({ desc: 'created_at' });
		expect(entrySortOrder('unknown', items, { asc, desc })).toEqual({ desc: 'created_at' });
		const randomOrder = entrySortOrder('random', items, { asc, desc });
		expect(randomOrder).not.toEqual({ desc: 'created_at' });
		expect(randomOrder).not.toEqual({ asc: 'created_at' });
	});
});
