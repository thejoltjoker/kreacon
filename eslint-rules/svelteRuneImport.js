import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** @type {Map<string, [string, string][]>} */
const importsMapByRoot = new Map();

/** @param {string} root @returns {[string, string][]} */
function readImportsMap(root) {
	let imports = importsMapByRoot.get(root);
	if (imports == null) {
		const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
		imports = Object.entries(pkg.imports ?? {});
		importsMapByRoot.set(root, imports);
	}
	return imports;
}

/** @param {[string, string][]} imports @param {string} specifier */
function resolveSubpathImport(imports, specifier) {
	for (const [pattern, target] of imports) {
		if (!pattern.includes('*')) continue;
		const [prefix, suffix] = pattern.split('*');
		if (specifier.startsWith(prefix) && specifier.endsWith(suffix)) {
			const match = specifier.slice(prefix.length, specifier.length - suffix.length);
			return target.replace('*', match);
		}
	}
	return null;
}

/** @type {import('eslint').Rule.RuleModule} */
export default {
	meta: {
		type: 'problem',
		fixable: 'code',
		schema: [
			{ type: 'object', properties: { root: { type: 'string' } }, additionalProperties: false }
		],
		messages: {
			runeModule:
				"'{{specifier}}' is a rune module ({{file}}). Import it as '{{specifier}}.js' so tools that follow package.json imports can resolve it."
		}
	},
	create(context) {
		const root = context.options[0]?.root ?? context.cwd;
		const imports = readImportsMap(root);

		/** @param {import('estree').Node | null | undefined} source */
		function check(source) {
			if (source?.type !== 'Literal' || typeof source.value !== 'string') return;
			const specifier = source.value;
			if (!specifier.startsWith('#') || !specifier.endsWith('.svelte')) return;
			const target = resolveSubpathImport(imports, specifier);
			if (target == null) return;
			const path = join(root, target);
			if (existsSync(path) || !existsSync(`${path}.ts`)) return;
			context.report({
				node: source,
				messageId: 'runeModule',
				data: { specifier, file: `${target}.ts` },
				fix: (fixer) => {
					const quote = source.raw?.[0] ?? "'";
					return fixer.replaceText(source, `${quote}${specifier}.js${quote}`);
				}
			});
		}

		return {
			ImportDeclaration: (node) => check(node.source),
			ExportNamedDeclaration: (node) => check(node.source),
			ExportAllDeclaration: (node) => check(node.source),
			ImportExpression: (node) => check(node.source)
		};
	}
};
