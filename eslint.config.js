import prettier from 'eslint-config-prettier';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';
import unusedImports from 'eslint-plugin-unused-imports';
import svelteRuneImport from './eslint-rules/svelteRuneImport.js';
import playwright from 'eslint-plugin-playwright';
export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	prettier,
	...svelte.configs['flat/prettier'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte'],

		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		},
		rules: {
			// $bindable + $effect assignments look unused to ESLint
			'no-useless-assignment': 'off'
		}
	},
	{
		files: ['**/*.e2e.ts', 'src/routes/_e2e/**'],
		plugins: { playwright },
		rules: {
			'playwright/prefer-web-first-assertions': 'error'
		}
	},
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'dist/',
			'node_modules/',
			'playwright-report/',
			'test-results/',
			'.agents/',
			'.claude/',
			'storybook-static/',
			'**/*.svelte.ts'
		]
	},
	{
		plugins: {
			'unused-imports': unusedImports,
			kreacon: { rules: { 'svelte-rune-import': svelteRuneImport } }
		},
		rules: {
			'kreacon/svelte-rune-import': 'error',
			'@typescript-eslint/no-unused-vars': 'off',
			'unused-imports/no-unused-imports': 'error',
			'unused-imports/no-unused-vars': [
				'warn',
				{
					vars: 'all',
					varsIgnorePattern: '^_',
					args: 'after-used',
					argsIgnorePattern: '^_'
				}
			],
			'svelte/no-navigation-without-resolve': [
				'error',
				{
					ignoreLinks: true
				}
			]
		}
	}
);
