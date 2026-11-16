#!/usr/bin/env node
/**
 * The make command's thin entry (scripts/DOCS.md § Agent worktrees): Read →
 * Inspect → Judge → Make → Report. Every process and file-system touch lives
 * here; the pure functions live in lib/worktree/. Run from the shared tree as
 * `node scripts/make-worktree.mjs <branch>`. It catches every error it did not
 * expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `make-worktree: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. Refusals and the report, its notices included, go to stdout; the
 *   cause of exit 2 goes to stderr. Exit status is set (`process.exitCode`),
 *   never forced.
 * - **Read** — `parseWorktreeArguments(process.argv.slice(2))`; refused → its
 *   refusal printed as below, exit 3, before git is asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars`, run bare (no
 *   option before `rev-parse`) with the inherited environment (a failure fails
 *   closed, exit 2); its output, split on whitespace, the names; then
 *   `isolateGitEnvironment(process.env, names)`: every later git call runs in
 *   it. Every git call is `git --no-replace-objects -c core.fsmonitor=false
 *   <args…>` by argument list, never a shell, with `git` found by `PATH`, and
 *   its output captured, never inherited.
 * - **Inspect** — `git rev-parse --show-toplevel` (its first line, the top
 *   level every later call runs in; outside a repository it fails, exit 2);
 *   then the make facts, `<path>` being `<topLevel>/.worktrees/<branch>`:
 *   - `isValidName` — `git check-ref-format --branch <branch>`: exit 0 → its
 *     first line equals `<branch>`; exit 128 → `false` (git's refusal; its
 *     message, which git may translate, is never read).
 *   - `baseRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached).
 *   - `baseSha` — where `baseRef` is not `null`, the first line of
 *     `git rev-parse --verify --end-of-options HEAD^{commit}` (a base with no
 *     commit yet fails it, exit 2); where `baseRef` is `null`, `null`, and no
 *     call is made.
 *   - `ignoreSource` — `git check-ignore -v -z --stdin`, given
 *     `.worktrees/<branch>` and a NUL on its standard input, its output split
 *     at NUL into the rule's source file, its line, its pattern and the path:
 *     exit 0 → the source file, exactly as git names it, or `null` where the
 *     pattern starts with `!` (a negated rule, which ignores nothing); exit 1
 *     → `null` (no rule matches).
 *   - `branchExists` — whether a line of
 *     `git for-each-ref --format=%(refname) refs/heads/` equals
 *     `refs/heads/<branch>`: a branch is looked up by its full ref only.
 *   - `pathExists` — whether the file system has an entry of any kind at
 *     `<path>`, read without following a link (`lstat`), so a dangling link is
 *     one; `false` where there is none (`ENOENT`); any other error is one it
 *     did not expect.
 *   - `baseModuleEntries` — the names `readdir` gives for
 *     `<topLevel>/node_modules`, in the order it gives them; `null` where there
 *     is none (`ENOENT`); any other error is one it did not expect.
 *   - `hasExclude` — `true` only where `<topLevel>/.claude/settings.local.json`
 *     reads as UTF-8 and parses as JSON into an object whose `claudeMdExcludes`
 *     is an array with an item that is exactly the string
 *     `'**' + '/.worktrees/**'` (the README's governance exclude, written as
 *     two parts so that this comment stays open), compared case for case;
 *     everything else — no file, a folder there, any error reading it,
 *     malformed JSON, `null` or another value that is not an object,
 *     `claudeMdExcludes` missing or not an array — gives `false`, never a
 *     failure.
 *   - `hooksPath` — `git config --get core.hooksPath`: exit 0 → its first
 *     line; exit 1 → `null` (unset).
 *   - `baseHookEntries` — where `hooksPath` is not `null` and starts with
 *     neither `/` nor `~`: the names `readdir` gives for
 *     `<topLevel>/<hooksPath>`, in its order, kept where `lstat` reads a
 *     regular file (a link or a folder there is left out); `null` where there
 *     is no folder there (`ENOENT` or `ENOTDIR`); any other error is one it did
 *     not expect. Otherwise `null`, and nothing is read.
 *
 *   A git call that fails — a non-zero exit it does not name above, or a
 *   signal — fails closed: exit 2, its cause `git <its arguments after
 *   `--no-replace-objects -c core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`, or, where that line is empty,
 *   `exit status <its exit status>` (for a signal, `signal <its name>`; for a
 *   git that could not be started, the error's message).
 * - **Judge** — `judgeMakeFacts(facts)`; refused → every refusal printed,
 *   exit 3. Its `TypeError`, from the hook plan, is an error it did not
 *   expect: a directory listing never yields one.
 * - **Make** — `git worktree add --quiet --no-track --lock
 *   --reason=<MAKE_LOCK_REASON> -b <branch> .worktrees/<branch> <baseSha>`,
 *   the reason one argument, the default export of
 *   `lib/worktree/make-lock-reason.mjs`: git makes `.worktrees/` where it is
 *   absent, checks the new branch out at `<path>` from the tip read at
 *   Inspect, with no upstream, locked with the make lock, and runs the
 *   `post-checkout` hook git's configuration names in it, as git does
 *   (scripts/README.md § Agent worktrees › Stated limits).
 *   git failing — the hook's non-zero exit included — is a failed call as
 *   above, exit 2, the worktree left as git left it — after a failed
 *   `post-checkout` hook, registered and locked. Then
 *   `planModuleLinks(baseModuleEntries)` (its `TypeError` is an error it did
 *   not expect: a directory listing never yields one) and the folder of
 *   links, `<path>/node_modules`, made as a folder:
 *   - each `link` entry — a symbolic link `<path>/node_modules/<entry>` whose
 *     target is the shared entry's absolute path,
 *     `<topLevel>/node_modules/<entry>`;
 *   - each `copy` entry (`.bin`) — a folder `<path>/node_modules/<entry>`
 *     holding, for each name `readdir` gives for
 *     `<topLevel>/node_modules/<entry>`, in its order, a symbolic link of that
 *     name: where the shared one is a link, with its own target, read by
 *     `readlink` and written verbatim; otherwise with its absolute path as
 *     the target;
 *   - each `skip` entry — nothing.
 *
 *   Then `planHookCopy(hooksPath, baseHookEntries)`; where it is `copy`, the
 *   folder `<path>/<folder>` made with its parents (`.husky/` is the branch's
 *   own, checked out), and each entry copied into it from
 *   `<topLevel>/<folder>/<entry>` with `copyFileSync` and `COPYFILE_EXCL` — a
 *   file already there, a link included, is an error it did not expect, never
 *   overwritten or followed — then given the shared
 *   file's mode with `chmodSync`; `none` and `uncopied` write nothing (the
 *   notice came from the judgement).
 *
 *   An error here is one it did not expect: exit 2, the worktree left
 *   half-made, nothing deleted (scripts/README.md § Agent worktrees › Exit).
 * - **Report** — on stdout, `make-worktree: made <quoted path>`, the path
 *   quoted for a POSIX shell: wrapped in `'`, each `'` inside it written
 *   `'\''`; then `make-worktree: branch <branch>, from <baseRef> at
 *   <baseSha>`; then each notice, `make-worktree: <notice>`; exit 0.
 * - **A refusal** prints two lines on stdout:
 *   `make-worktree: refused (<kind>): <failure>` and
 *   `make-worktree:   fix: <fix>`.
 * - **Exit 2** prints `make-worktree: could not run: <cause>` on stderr, the
 *   cause cut to its first line; an error it did not expect gives its message
 *   as the cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	constants,
	copyFileSync,
	lstatSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	statSync,
	symlinkSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import judgeMakeFacts from './lib/worktree/judge-make-facts.mjs';
import MAKE_LOCK_REASON from './lib/worktree/make-lock-reason.mjs';
import parseWorktreeArguments from './lib/worktree/parse-worktree-arguments.mjs';
import planHookCopy from './lib/worktree/plan-hook-copy.mjs';
import planModuleLinks from './lib/worktree/plan-module-links.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/** @typedef {import('./lib/worktree/types.mjs').MakeFacts} MakeFacts */
/** @typedef {import('./lib/worktree/types.mjs').HookCopy} HookCopy */
/** @typedef {import('./lib/worktree/types.mjs').WorktreeRefusal} WorktreeRefusal */
/** @typedef {import('./lib/worktree/types.mjs').WorktreeExitCode} WorktreeExitCode */
/**
 * @typedef {object} GitContext Where and under what environment every git call
 *   runs.
 * @property {string | undefined} cwd The shared tree's top level; `undefined`
 *   only for the call that finds it.
 * @property {Record<string, string | undefined>} environment The inherited
 *   environment less git's repository-local variables.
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

// WHY two parts: this file's header comment names the glob, and a JSDoc cannot
// hold the two characters that close it.
const GOVERNANCE_EXCLUDE = '**' + '/.worktrees/**';

main();

function main() {
	try {
		process.exitCode = runMake(process.argv.slice(2));
	} catch (error) {
		printCouldNotRun(error);
		process.exitCode = 2;
	}
}

/**
 * @param {readonly string[]} args
 * @returns {WorktreeExitCode}
 */
function runMake(args) {
	const invocation = parseWorktreeArguments(args);
	if (!invocation.ok) {
		return printRefused([invocation.refusal]);
	}
	const { branch } = invocation.invocation;

	const environment = isolateGitEnvironment(
		process.env,
		readLocalVariableNames(),
	);
	const topLevel = readTopLevel(environment);
	const facts = readMakeFacts(branch, topLevel, { cwd: topLevel, environment });

	const judgement = judgeMakeFacts(facts);
	if (judgement.kind === 'refused') {
		return printRefused(judgement.refusals);
	}

	const worktreePath = worktreePathOf(topLevel, branch);
	makeWorktree(facts, worktreePath, { cwd: topLevel, environment });

	printLine(`made ${quoteForShell(worktreePath)}`);
	printLine(`branch ${branch}, from ${facts.baseRef} at ${facts.baseSha}`);
	judgement.notices.forEach(printLine);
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
	assertGitStatus(result, args, [0]);
	return result.stdout.split(/\s+/).filter((name) => name !== '');
}

/**
 * @param {Record<string, string | undefined>} environment
 * @returns {string}
 */
function readTopLevel(environment) {
	const { stdout } = runGit(['rev-parse', '--show-toplevel'], {
		cwd: undefined,
		environment,
	});
	return firstLine(stdout);
}

/**
 * @param {string} branch
 * @param {string} topLevel
 * @param {GitContext} context
 * @returns {MakeFacts}
 */
function readMakeFacts(branch, topLevel, context) {
	const baseRef = readBaseRef(context);
	return {
		branch,
		isValidName: readIsValidName(branch, context),
		topLevel,
		baseRef,
		baseSha: baseRef === null ? null : readBaseSha(context),
		ignoreSource: readIgnoreSource(branch, context),
		branchExists: readBranchExists(branch, context),
		pathExists: readPathExists(worktreePathOf(topLevel, branch)),
		baseModuleEntries: readBaseModuleEntries(topLevel),
		hasExclude: readHasExclude(topLevel),
		...readHookFacts(topLevel, context),
	};
}

/**
 * @param {string} branch
 * @param {GitContext} context
 * @returns {boolean} `false` where git refuses the name; its message, which git
 *   may translate, is never read.
 */
function readIsValidName(branch, context) {
	const { status, stdout } = runGit(
		['check-ref-format', '--branch', branch],
		context,
		[0, 128],
	);
	return status === 0 && firstLine(stdout) === branch;
}

/**
 * @param {GitContext} context
 * @returns {string | null} `null` when HEAD is detached.
 */
function readBaseRef(context) {
	const { status, stdout } = runGit(
		['symbolic-ref', '-q', 'HEAD'],
		context,
		[0, 1],
	);
	return status === 0 ? firstLine(stdout) : null;
}

/**
 * @param {GitContext} context
 * @returns {string}
 */
function readBaseSha(context) {
	const { stdout } = runGit(
		['rev-parse', '--verify', '--end-of-options', 'HEAD^{commit}'],
		context,
	);
	return firstLine(stdout);
}

/**
 * @param {string} branch
 * @param {GitContext} context
 * @returns {string | null} The file whose rule ignores `.worktrees/<branch>`,
 *   as git names it; `null` where no rule does, or the rule is a negated one.
 */
function readIgnoreSource(branch, context) {
	const { status, stdout } = runGit(
		['check-ignore', '-v', '-z', '--stdin'],
		context,
		[0, 1],
		`.worktrees/${branch}\0`,
	);
	if (status !== 0) {
		return null;
	}
	const [source, , pattern] = stdout.split('\0');
	return pattern.startsWith('!') ? null : source;
}

/**
 * @param {string} branch
 * @param {GitContext} context
 * @returns {boolean} Whether a ref is `refs/heads/<branch>`: a branch is looked
 *   up by its full ref only.
 */
function readBranchExists(branch, context) {
	const { stdout } = runGit(
		['for-each-ref', '--format=%(refname)', 'refs/heads/'],
		context,
	);
	return stdout.split('\n').includes(`refs/heads/${branch}`);
}

/**
 * @param {string} entryPath
 * @returns {boolean} Whether anything is there, a dangling link included.
 */
function readPathExists(entryPath) {
	try {
		lstatSync(entryPath);
		return true;
	} catch (error) {
		if (isMissing(error)) {
			return false;
		}
		throw error;
	}
}

/**
 * @param {string} topLevel
 * @returns {string[] | null} `null` where the shared tree has no
 *   `node_modules`.
 */
function readBaseModuleEntries(topLevel) {
	try {
		return readdirSync(path.join(topLevel, 'node_modules'));
	} catch (error) {
		if (isMissing(error)) {
			return null;
		}
		throw error;
	}
}

/**
 * @param {string} topLevel
 * @returns {boolean} Whether the governance exclude is listed; anything that
 *   keeps it from being read gives `false`, never a failure.
 */
function readHasExclude(topLevel) {
	try {
		const settings = JSON.parse(
			readFileSync(
				path.join(topLevel, '.claude', 'settings.local.json'),
				'utf8',
			),
		);
		return (
			typeof settings === 'object' &&
			settings !== null &&
			Array.isArray(settings.claudeMdExcludes) &&
			settings.claudeMdExcludes.includes(GOVERNANCE_EXCLUDE)
		);
	} catch {
		return false;
	}
}

/**
 * @param {string} topLevel
 * @param {GitContext} context
 * @returns {Pick<MakeFacts, 'hooksPath' | 'baseHookEntries'>}
 */
function readHookFacts(topLevel, context) {
	const { status, stdout } = runGit(
		['config', '--get', 'core.hooksPath'],
		context,
		[0, 1],
	);
	const hooksPath = status === 0 ? firstLine(stdout) : null;
	const isRelative =
		hooksPath !== null &&
		!hooksPath.startsWith('/') &&
		!hooksPath.startsWith('~');
	return {
		hooksPath,
		baseHookEntries: isRelative
			? readRegularFileNames(path.join(topLevel, hooksPath))
			: null,
	};
}

/**
 * @param {string} folder
 * @returns {string[] | null} The names of the regular files directly in
 *   `folder`, in `readdir`'s order; `null` where there is no folder there.
 */
function readRegularFileNames(folder) {
	try {
		return readdirSync(folder).filter((name) =>
			lstatSync(path.join(folder, name)).isFile(),
		);
	} catch (error) {
		if (isMissing(error) || isNotFolder(error)) {
			return null;
		}
		throw error;
	}
}

/**
 * `git worktree add`, then the folder of links by the link plan.
 *
 * @param {MakeFacts} facts
 * @param {string} worktreePath
 * @param {GitContext} context
 */
function makeWorktree(facts, worktreePath, context) {
	const { branch, topLevel } = facts;
	runGit(
		[
			'worktree',
			'add',
			'--quiet',
			'--no-track',
			'--lock',
			`--reason=${MAKE_LOCK_REASON}`,
			'-b',
			branch,
			`.worktrees/${branch}`,
			/** @type {string} */ (facts.baseSha),
		],
		context,
	);

	const plan = planModuleLinks(
		/** @type {readonly string[]} */ (facts.baseModuleEntries),
	);
	const sharedModules = path.join(topLevel, 'node_modules');
	const linkedModules = path.join(worktreePath, 'node_modules');
	mkdirSync(linkedModules);
	for (const entry of plan.link) {
		symlinkSync(
			path.join(sharedModules, entry),
			path.join(linkedModules, entry),
		);
	}
	for (const entry of plan.copy) {
		copyAsLinks(
			path.join(sharedModules, entry),
			path.join(linkedModules, entry),
		);
	}

	const hookCopy = planHookCopy(facts.hooksPath, facts.baseHookEntries);
	if (hookCopy.kind === 'copy') {
		copyHookFolder(topLevel, worktreePath, hookCopy);
	}
}

/**
 * The shared tree's hooks folder copied into the worktree: each entry with
 * `COPYFILE_EXCL`, so a file already there, a link included, is an error and
 * never overwritten or followed, then given the shared file's mode.
 *
 * @param {string} topLevel
 * @param {string} worktreePath
 * @param {Extract<HookCopy, { kind: 'copy' }>} hookCopy
 */
function copyHookFolder(topLevel, worktreePath, hookCopy) {
	const sharedFolder = path.join(topLevel, hookCopy.folder);
	const copiedFolder = path.join(worktreePath, hookCopy.folder);
	mkdirSync(copiedFolder, { recursive: true });
	for (const entry of hookCopy.entries) {
		const shared = path.join(sharedFolder, entry);
		const copied = path.join(copiedFolder, entry);
		const mode = statSync(shared).mode & 0o7777;
		copyFileSync(shared, copied, constants.COPYFILE_EXCL);
		chmodSync(copied, mode);
	}
}

/**
 * A folder holding a link for each entry of `sharedFolder`: where the shared
 * one is a link, with its own target; otherwise with its absolute path.
 *
 * @param {string} sharedFolder
 * @param {string} linkedFolder
 */
function copyAsLinks(sharedFolder, linkedFolder) {
	const names = readdirSync(sharedFolder);
	mkdirSync(linkedFolder);
	for (const name of names) {
		const shared = path.join(sharedFolder, name);
		symlinkSync(
			lstatSync(shared).isSymbolicLink() ? readlinkSync(shared) : shared,
			path.join(linkedFolder, name),
		);
	}
}

/**
 * @param {string} topLevel
 * @param {string} branch
 * @returns {string}
 */
function worktreePathOf(topLevel, branch) {
	return path.join(topLevel, '.worktrees', branch);
}

/**
 * @param {readonly string[]} args The arguments after git's own fixed options.
 * @param {GitContext} context
 * @param {readonly number[]} [acceptedStatuses] The exit statuses that are
 *   answers, not failures.
 * @param {string} [input] What git reads on its standard input.
 * @returns {{ status: number | null, stdout: string }}
 */
function runGit(args, context, acceptedStatuses = [0], input = undefined) {
	const result = spawnSync('git', [...GIT_PREFIX, ...args], {
		cwd: context.cwd,
		env: context.environment,
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
		input,
	});
	assertGitStatus(result, args, acceptedStatuses);
	return { status: result.status, stdout: result.stdout };
}

/**
 * A git call that fails — a status that is no answer, or a signal — fails
 * closed.
 *
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @param {readonly string[]} args
 * @param {readonly number[]} acceptedStatuses
 */
function assertGitStatus(result, args, acceptedStatuses) {
	const isAnswer =
		result.error === undefined &&
		result.signal === null &&
		result.status !== null &&
		acceptedStatuses.includes(result.status);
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

/**
 * @param {unknown} error
 * @returns {boolean} Whether the file system found a file where a folder was
 *   asked for.
 */
function isNotFolder(error) {
	return (
		error instanceof Error &&
		/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOTDIR'
	);
}

/**
 * Quoted for a POSIX shell: wrapped in single quotes, each one inside written
 * as `'\''`.
 *
 * @param {string} text
 * @returns {string}
 */
function quoteForShell(text) {
	return `'${text.replaceAll("'", `'\\''`)}'`;
}

/**
 * @param {readonly WorktreeRefusal[]} refusals
 * @returns {3}
 */
function printRefused(refusals) {
	for (const refusal of refusals) {
		printLine(`refused (${refusal.kind}): ${refusal.failure}`);
		printLine(`  fix: ${refusal.fix}`);
	}
	return 3;
}

/** @param {string} text */
function printLine(text) {
	process.stdout.write(`${escapeText(`make-worktree: ${text}`)}\n`);
}

/** @param {unknown} error */
function printCouldNotRun(error) {
	const message = error instanceof Error ? error.message : String(error);
	process.stderr.write(
		`${escapeText(`make-worktree: could not run: ${firstLine(message)}`)}\n`,
	);
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	return text.split('\n')[0];
}
