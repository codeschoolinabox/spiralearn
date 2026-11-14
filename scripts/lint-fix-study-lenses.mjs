/**
 * Scoped, allowlisted autofix for study-lenses/ — the runnable entry point for
 * eslint.fix.config.mjs (which documents WHY this is a separate, minimal config).
 *
 *   npm run lint:fix:study-lenses -- <file>...
 *
 * The static gate runs it on a session's own files, before prettier, tsc and
 * eslint. It takes the files explicitly and refuses to run without them: a
 * whole-tree pass in a shared worktree would rewrite a peer's files. To sweep the tree on
 * purpose, pass the glob: `npm run lint:fix:study-lenses --
 * 'src/lib/study-lenses/**\/*.{ts,tsx}'`. It is NOT wired into the git hooks —
 * pre-commit stays a prettier check only. Review the diff before staging.
 */

import { spawnSync } from 'node:child_process';

const files = process.argv.slice(2);

if (files.length === 0) {
	console.error(
		'usage: npm run lint:fix:study-lenses -- <file>...  (own files only; refuses a bare run)',
	);
	process.exit(1);
}

const eslint = spawnSync(
	'node_modules/.bin/eslint',
	['--config', 'eslint.fix.config.mjs', '--fix', '--no-warn-ignored', ...files],
	{ stdio: 'inherit' },
);

if (eslint.status === 0) {
	console.log(
		'\nautofix pass complete — review `git diff` before staging (pre-commit is prettier-only).',
	);
}

process.exit(eslint.status ?? 1);
