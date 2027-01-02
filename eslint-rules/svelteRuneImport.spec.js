import { RuleTester } from 'eslint';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import ts from 'typescript-eslint';
import { afterAll, describe, it } from 'vitest';
import rule from './svelteRuneImport.js';

RuleTester.describe = describe;
RuleTester.it = it;

const root = mkdtempSync(join(tmpdir(), 'svelte-rune-import-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function touch(path, content = '') {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), content);
}

touch(
	'package.json',
	JSON.stringify({
		imports: { '#*': './src/*', '#lib': './src/lib/index.ts', '#lib/*': './src/lib/*' }
	})
);
touch('src/lib/screening/motionDriver.svelte.ts');
touch('src/lib/components/Button.svelte');

const tester = new RuleTester({
	languageOptions: { ecmaVersion: 'latest', sourceType: 'module' }
});
const options = [{ root }];
const filename = join(root, 'src/routes/page.js');

tester.run('svelte-rune-import', rule, {
	valid: [
		{
			name: 'a #lib import of a Svelte component',
			code: "import Button from '#lib/components/Button.svelte';",
			filename,
			options
		},
		{
			name: 'a rune module already imported with .svelte.js',
			code: "import { createMotionDriver } from '#lib/screening/motionDriver.svelte.js';",
			filename,
			options
		},
		{
			name: 'a relative import of a rune module',
			code: "import { PrepareController } from './prepareController.svelte';",
			filename,
			options
		}
	],
	invalid: [
		{
			name: 'a #lib import of a .svelte.ts rune module',
			code: "import { createMotionDriver } from '#lib/screening/motionDriver.svelte';",
			output: "import { createMotionDriver } from '#lib/screening/motionDriver.svelte.js';",
			filename,
			options,
			errors: [{ messageId: 'runeModule' }]
		},
		{
			name: 'a type-only re-export and a dynamic import of a rune module',
			code: "export type { X } from '#lib/screening/motionDriver.svelte';\nconst m = import('#lib/screening/motionDriver.svelte');",
			output:
				"export type { X } from '#lib/screening/motionDriver.svelte.js';\nconst m = import('#lib/screening/motionDriver.svelte.js');",
			filename,
			options,
			languageOptions: { parser: ts.parser },
			errors: [{ messageId: 'runeModule' }, { messageId: 'runeModule' }]
		}
	]
});
