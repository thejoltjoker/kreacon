#!/usr/bin/env node
/**
 * Fails when the git diff vs a base ref adds comment lines under src/.
 * Allowlisted: eslint/ts/fallow/prettier suppressions and TODO/FIXME.
 *
 * Usage: node scripts/check-added-comments.mjs [--base <ref>]
 * Default base: merge-base with origin/main, then main, then HEAD (staged+unstaged).
 */

import { execFileSync } from 'node:child_process';
import { styleText } from 'node:util';

const ALLOWED =
	/^\s*(?:\/\/|\/\*+|\*)\s*(?:eslint(?:-disable(?:-next-line)?)?|@ts-(?:expect-error|ignore|nocheck)|fallow-ignore|prettier-ignore|TODO\b|FIXME\b)/;

const IGNORE_PATH =
	/(^|\/)(_e2e\/|.*\.e2e\.ts$|.*\.test\.ts$|.*\.spec\.ts$|migrations\/|seeds\/|.*\.snap$)/;

function git(args, { allowFail = false } = {}) {
	try {
		return execFileSync('git', args, { encoding: 'utf8' }).trimEnd();
	} catch (error) {
		if (allowFail) return null;
		throw error;
	}
}

function resolveBase(explicit) {
	if (explicit) return explicit;
	for (const remote of ['origin/main', 'main']) {
		const mb = git(['merge-base', 'HEAD', remote], { allowFail: true });
		if (mb) return mb;
	}
	return 'HEAD';
}

function parseArgs(argv) {
	let base;
	for (let i = 0; i < argv.length; i++) {
		if (argv[i] === '--base' && argv[i + 1]) {
			base = argv[++i];
		}
	}
	return { base };
}

function isCommentLine(line) {
	const trimmed = line.trimStart();
	if (trimmed.startsWith('//')) return true;
	if (trimmed.startsWith('/*') || trimmed.startsWith('*')) return true;
	if (trimmed.startsWith('<!--')) return true;
	return false;
}

function collectFindings(diff) {
	const findings = [];
	let file = null;
	for (const line of diff.split('\n')) {
		if (line.startsWith('+++ b/')) {
			file = line.slice(6);
			continue;
		}
		if (!file || !file.startsWith('src/') || IGNORE_PATH.test(file)) continue;
		if (!line.startsWith('+') || line.startsWith('+++')) continue;
		const body = line.slice(1);
		if (!isCommentLine(body)) continue;
		if (ALLOWED.test(body)) continue;
		findings.push({ file, line: body.trimEnd() });
	}
	return findings;
}

const { base: baseArg } = parseArgs(process.argv.slice(2));
const base = resolveBase(baseArg);
const diff = git(['diff', '-U0', `${base}...HEAD`, '--', 'src/'], { allowFail: true }) ?? '';
const working = git(['diff', '-U0', 'HEAD', '--', 'src/'], { allowFail: true }) ?? '';
const staged = git(['diff', '-U0', '--cached', '--', 'src/'], { allowFail: true }) ?? '';
const findings = collectFindings([diff, working, staged].join('\n'));

// De-dupe identical file+line
const seen = new Set();
const unique = findings.filter((f) => {
	const key = `${f.file}\0${f.line}`;
	if (seen.has(key)) return false;
	seen.add(key);
	return true;
});

if (unique.length === 0) {
	process.exit(0);
}

const red = (s) => (process.stdout.isTTY ? styleText('red', s) : s);
console.error(
	red(
		`check:comments — ${unique.length} new comment line(s) vs ${base}. Keep comments only for non-obvious why; see CODING_STANDARDS.md.`
	)
);
for (const f of unique) {
	console.error(`  ${f.file}: ${f.line}`);
}
process.exit(1);
