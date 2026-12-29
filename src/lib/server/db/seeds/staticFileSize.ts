import { statSync } from 'node:fs';
import { join } from 'node:path';

export function staticFileSize(url: string) {
	try {
		return statSync(join(process.cwd(), 'static', url)).size;
	} catch {
		return 0;
	}
}
