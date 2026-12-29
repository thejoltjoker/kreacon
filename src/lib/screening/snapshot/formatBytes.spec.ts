import { expect, it } from 'vitest';
import { formatBytes } from './formatBytes';

it('formats byte sizes', () => {
	expect(formatBytes(512)).toBe('512 B');
	expect(formatBytes(1536)).toBe('1.5 KB');
	expect(formatBytes(20 * 1024 * 1024)).toBe('20 MB');
	expect(formatBytes(3 * 1024 ** 3)).toBe('3.0 GB');
});
