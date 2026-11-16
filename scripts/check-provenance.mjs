#!/usr/bin/env node
/**
 * The provenance check's thin entry (scripts/DOCS.md § Provenance check): List
 * → Select → Read → Find → Report. Every process and file-system touch lives
 * here; the pure functions live in lib/check-provenance/. Run from a worktree's
 * top level as `node scripts/check-provenance.mjs`, with no argument. It
 * catches every error it did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `check-provenance: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. The listing goes to stdout; the cause of exit 2 to stderr. Exit
 *   status is set (`process.exitCode`), never forced.
 * - **Arguments** — any argument → `check-provenance: refused: expected no
 *   arguments`, exit 3, before git is asked anything.
 * - **List** — `git --no-replace-objects -c core.fsmonitor=false ls-files -z`
 *   in the isolated git environment (lib/ci-act/isolate-git-environment.mjs, as
 *   the merge check builds it), at `git rev-parse --show-toplevel`'s first
 *   line; its output split at NUL, the empty fields dropped. A failed git call
 *   is exit 2, its cause `git <its arguments after the fixed three> failed:
 *   <the first line of its stderr>`, or, where that line is empty, `signal <its
 *   name>`, the spawn error's message, or `exit status <n>`.
 * - **Select** — `isInScope` (lib/check-provenance/is-in-scope.mjs), in the
 *   listing's order.
 * - **Read** — each selected path from the working tree as UTF-8; a path with
 *   no regular file there (`ENOENT`, a folder, a link) is skipped; any other
 *   error is one it did not expect.
 * - **Find** — `findFlags(path, text)` (lib/check-provenance/find-flags.mjs)
 *   per file, concatenated in that order.
 * - **Report** — `renderListing(flags)` (lib/check-provenance/render-listing.mjs),
 *   each line printed; exit 0 whatever the count: the listing blocks nothing.
 * - **Exit 2** prints `check-provenance: could not run: <cause>` on stderr, the
 *   cause cut to its first line.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import process from 'node:process';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import findFlags from './lib/check-provenance/find-flags.mjs';
import isInScope from './lib/check-provenance/is-in-scope.mjs';
import renderListing from './lib/check-provenance/render-listing.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/**
 * @typedef {object} GitContext
 * @property {string | undefined} cwd
 * @property {Record<string, string | undefined>} environment
 */

// WHY above the call: an entry runs at load, and a const read by a function
// it calls must already be initialised.
const GIT_PREFIX = Object.freeze([
	'--no-replace-objects',
	'-c',
	'core.fsmonitor=false',
]);

// WHY large: a git call's output is captured whole, and spawnSync's default
// buffer would end a big listing as a failed call.
const MAX_BUFFER = 256 * 1024 * 1024;

main();

function main() {
	try {
		process.exitCode = runCheck(process.argv.slice(2));
	} catch (error) {
		printCouldNotRun(error);
		process.exitCode = 2;
	}
}

/**
 * @param {readonly string[]} args
 * @returns {0 | 3}
 */
function runCheck(args) {
	if (args.length > 0) {
		printLine('refused: expected no arguments');
		return 3;
	}
	const environment = isolateGitEnvironment(
		process.env,
		readLocalVariableNames(),
	);
	const topLevel = firstLine(
		runGit(['rev-parse', '--show-toplevel'], { cwd: undefined, environment }),
	);
	const context = { cwd: topLevel, environment };

	const flags = listTrackedPaths(context)
		.filter(isInScope)
		.flatMap((file) => flagsOf(file, topLevel));
	renderListing(flags).forEach(printLine);
	return 0;
}

/**
 * The names git treats as repository-local, read bare: no option before
 * `rev-parse`, and the environment as inherited, since this is what builds the
 * isolated one.
 *
 * @returns {string[]}
 */
function readLocalVariableNames() {
	const args = ['rev-parse', '--local-env-vars'];
	const result = spawnSync('git', args, {
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
	assertGitStatus(result, args);
	return result.stdout.split(/\s+/).filter((name) => name !== '');
}

/**
 * @param {GitContext} context
 * @returns {string[]} Every tracked path, in git's order.
 */
function listTrackedPaths(context) {
	return runGit(['ls-files', '-z'], context)
		.split('\0')
		.filter((field) => field !== '');
}

/**
 * @param {string} file Repository-relative.
 * @param {string} topLevel
 * @returns {import('./lib/check-provenance/types.mjs').Flag[]} None where the
 *   working tree holds no regular file at the path.
 */
function flagsOf(file, topLevel) {
	const text = readRegularFile(`${topLevel}/${file}`);
	return text === undefined ? [] : findFlags(file, text);
}

/**
 * @param {string} fullPath
 * @returns {string | undefined} The file's UTF-8 text; undefined where nothing
 *   regular is there (missing, a folder, a link).
 */
function readRegularFile(fullPath) {
	try {
		if (!lstatSync(fullPath).isFile()) {
			return undefined;
		}
		return readFileSync(fullPath, 'utf8');
	} catch (error) {
		if (isMissing(error)) {
			return undefined;
		}
		throw error;
	}
}

/**
 * @param {readonly string[]} args The arguments after git's own fixed options.
 * @param {GitContext} context
 * @returns {string} Git's standard output.
 */
function runGit(args, context) {
	const result = spawnSync('git', [...GIT_PREFIX, ...args], {
		cwd: context.cwd,
		env: context.environment,
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
	assertGitStatus(result, args);
	return result.stdout;
}

/**
 * A git call that fails — a status other than 0, or a signal — fails closed.
 *
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @param {readonly string[]} args
 */
function assertGitStatus(result, args) {
	const isAnswer =
		result.error === undefined && result.signal === null && result.status === 0;
	if (!isAnswer) {
		throw new Error(`git ${args.join(' ')} failed: ${describeFailure(result)}`);
	}
}

/**
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @returns {string} The first line of git's stderr; where it wrote none, what
 *   spawnSync knows.
 */
function describeFailure(result) {
	const stderrLine = firstLine(result.stderr ?? '');
	if (stderrLine !== '') {
		return stderrLine;
	}
	// WHY the signal first: a call that overflows `maxBuffer` is killed and
	// returns both its signal and an `ENOBUFS` error; the signal is the cause.
	if (result.signal !== null) {
		return `signal ${result.signal}`;
	}
	return result.error?.message ?? `exit status ${result.status}`;
}

/**
 * @param {unknown} error
 * @returns {boolean} Whether the file system reported nothing there.
 */
function isMissing(error) {
	return (
		error instanceof Error &&
		/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT'
	);
}

/** @param {string} text */
function printLine(text) {
	process.stdout.write(`${escapeText(`check-provenance: ${text}`)}\n`);
}

/** @param {unknown} error */
function printCouldNotRun(error) {
	const message = error instanceof Error ? error.message : String(error);
	process.stderr.write(
		`${escapeText(`check-provenance: could not run: ${firstLine(message)}`)}\n`,
	);
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	return text.split('\n')[0];
}
