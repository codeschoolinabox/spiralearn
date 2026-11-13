#!/usr/bin/env node
/**
 * The remove command's thin entry (scripts/DOCS.md § Agent worktrees): Read →
 * Inspect → Judge → Remove → Report. Every process touch lives here; git's
 * removal is the only delete; the pure functions live in lib/worktree/, and
 * the status paths are read by the merge check's
 * lib/check-merge/parse-status-paths.mjs. Run from the shared tree as
 * `node scripts/remove-worktree.mjs <branch>`. It catches every error it did
 * not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `remove-worktree: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. Refusals and the report go to stdout; the cause of exit 2 goes to
 *   stderr. Exit status is set (`process.exitCode`), never forced.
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
 *   then the remove facts, `<path>` being `<topLevel>/.worktrees/<branch>`:
 *   - `isValidName` — `git check-ref-format --branch <branch>`: exit 0 → its
 *     first line equals `<branch>`; exit 128 → `false` (git's refusal; its
 *     message, which git may translate, is never read).
 *   - `baseRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached).
 *   - `isRegistered`, `worktreeBranchRef`, `lockReason` —
 *     `readRegisteredWorktree(<stdout>, topLevel, branch)` of
 *     `git worktree list --porcelain -z`.
 *   - `folderExists` — the file system's own entry at `<path>`, read without
 *     following a link (`lstat`), is a directory; `false` where there is none
 *     (`ENOENT`); any other error is one it did not expect.
 *   - `uncleanPaths` — where `isRegistered` and `folderExists` are both
 *     `true`, `parseStatusPaths` of `git --no-optional-locks status
 *     --porcelain=v1 -z --untracked-files=all --ignore-submodules=none
 *     --no-renames` (the `--no-optional-locks` is git's own option, placed
 *     before `status` beside the other two), run with `<path>` as its working
 *     directory; otherwise `[]`, and no `status` call is made.
 *   - `isMerged` — from `git for-each-ref --format=%(refname)%00%(objectname)
 *     refs/heads/`: the base's tip, the object name of the one record whose
 *     ref name equals `baseRef` (none where `baseRef` is `null`), and the
 *     branch's tip, of the one whose ref name equals `refs/heads/<branch>`,
 *     compared as strings — a branch is looked up by its full ref only. Either
 *     missing → `null`; else `git merge-base --is-ancestor <branch's tip>
 *     <base's tip>`: exit 0 → `true`, exit 1 → `false`.
 *
 *   A git call that fails — a non-zero exit it does not name above, or a
 *   signal — fails closed: exit 2, its cause `git <its arguments after
 *   `--no-replace-objects -c core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`, or, where that line is empty,
 *   `exit status <its exit status>` (for a signal, `signal <its name>`; for a
 *   git that could not be started, the error's message).
 * - **Judge** — `judgeRemoveFacts(facts)`; refused → every refusal printed,
 *   exit 3.
 * - **Remove** — where the facts' `lockReason` is not `null` (the judgement
 *   being ready, it is the make lock: the judge refused any other), first
 *   `git worktree unlock .worktrees/<branch>`; then `git worktree remove
 *   .worktrees/<branch>`, never `--force`. Git refusing either is a failed call
 *   as above, exit 2 (the same fail-closed call; a git found by `PATH` that
 *   refuses the removal, or the unlock, pins each): a refused unlock leaves
 *   the worktree locked, a removal refused after the unlock leaves it
 *   unlocked — neither is undone. No unlock call is made for an unlocked
 *   worktree.
 * - **Report** — on stdout, `remove-worktree: removed <quoted path>`, the
 *   path quoted for a POSIX shell: wrapped in `'`, each `'` inside it written
 *   `'\''`; then `remove-worktree: branch <branch> left in place`; exit 0.
 * - **A refusal** prints two lines on stdout:
 *   `remove-worktree: refused (<kind>): <failure>` and
 *   `remove-worktree:   fix: <fix>`.
 * - **Exit 2** prints `remove-worktree: could not run: <cause>` on stderr, the
 *   cause cut to its first line; an error it did not expect gives its message
 *   as the cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { spawnSync } from 'node:child_process';
import { lstatSync } from 'node:fs';

import parseStatusPaths from './lib/check-merge/parse-status-paths.mjs';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import escapeText from './lib/shared/escape-text.mjs';
import judgeRemoveFacts from './lib/worktree/judge-remove-facts.mjs';
import parseWorktreeArguments from './lib/worktree/parse-worktree-arguments.mjs';
import readRegisteredWorktree from './lib/worktree/read-registered-worktree.mjs';

/**
 * @typedef {import('./lib/worktree/types.mjs').RemoveFacts} RemoveFacts
 * @typedef {import('./lib/worktree/types.mjs').WorktreeExitCode} WorktreeExitCode
 * @typedef {import('./lib/worktree/types.mjs').WorktreeRefusal} WorktreeRefusal
 *
 * @typedef {object} GitSession Where and in what environment git calls run.
 * @property {string | undefined} cwd The working directory; `undefined` is the
 *   process's own.
 * @property {Readonly<Record<string, string | undefined>>} environment
 */

const LINE_PREFIX = 'remove-worktree: ';

// What every git call but the one that lists the local variables starts with.
const GIT_OPTIONS = ['--no-replace-objects', '-c', 'core.fsmonitor=false'];

// WHY large: a git call's output is captured whole, and spawnSync's default
// buffer would end a long `git status` listing as a failed call.
const MAX_BUFFER = 256 * 1024 * 1024;

main();

function main() {
	try {
		process.exitCode = run();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		process.stderr.write(printedLine(`could not run: ${firstLine(message)}`));
		process.exitCode = 2;
	}
}

/** @returns {WorktreeExitCode} 0 or 3; exit 2 is a thrown error. */
function run() {
	const invocation = parseWorktreeArguments(process.argv.slice(2));
	if (!invocation.ok) {
		return refuse([invocation.refusal]);
	}
	const { branch } = invocation.invocation;

	const environment = isolateGitEnvironment(
		process.env,
		readLocalVariableNames(),
	);
	const topLevel = firstLine(
		runGit(['rev-parse', '--show-toplevel'], { cwd: undefined, environment })
			.stdout,
	);
	const session = { cwd: topLevel, environment };

	const facts = inspect(branch, topLevel, session);
	const judgement = judgeRemoveFacts(facts);
	if (judgement.kind === 'refused') {
		return refuse(judgement.refusals);
	}

	// WHY: any lock a ready judgement leaves is the make lock, which git's removal
	// refuses without `--force`; the unlock is the one step before it.
	if (facts.lockReason !== null) {
		runGit(['worktree', 'unlock', `.worktrees/${branch}`], session);
	}
	runGit(['worktree', 'remove', `.worktrees/${branch}`], session);

	process.stdout.write(
		printedLine(
			`removed ${quoteForShell(`${topLevel}/.worktrees/${branch}`)}`,
		) + printedLine(`branch ${branch} left in place`),
	);
	return 0;
}

/**
 * @param {string} branch
 * @param {string} topLevel
 * @param {GitSession} session
 * @returns {RemoveFacts}
 */
function inspect(branch, topLevel, session) {
	const worktreePath = `${topLevel}/.worktrees/${branch}`;

	const isValidName = readIsValidName(branch, session);
	const baseRef = readBaseRef(session);
	const registered = readRegisteredWorktree(
		runGit(['worktree', 'list', '--porcelain', '-z'], session).stdout,
		topLevel,
		branch,
	);
	const folderExists = isDirectory(worktreePath);
	const uncleanPaths =
		registered.isRegistered && folderExists
			? readUncleanPaths({ ...session, cwd: worktreePath })
			: [];
	const isMerged = readIsMerged(branch, baseRef, session);

	return {
		branch,
		isValidName,
		topLevel,
		baseRef,
		...registered,
		folderExists,
		uncleanPaths,
		isMerged,
	};
}

/** @returns {string[]} The variables git treats as repository-local. */
function readLocalVariableNames() {
	return spawnGit(
		['rev-parse', '--local-env-vars'],
		['rev-parse', '--local-env-vars'],
		{ cwd: undefined, environment: process.env },
		[0],
	)
		.stdout.split(/\s+/)
		.filter((name) => name !== '');
}

/**
 * @param {string} branch
 * @param {GitSession} session
 * @returns {boolean}
 */
function readIsValidName(branch, session) {
	const result = runGit(
		['check-ref-format', '--branch', branch],
		session,
		[0, 128],
	);
	return result.status === 0 && firstLine(result.stdout) === branch;
}

/**
 * @param {GitSession} session
 * @returns {string | null}
 */
function readBaseRef(session) {
	const result = runGit(['symbolic-ref', '-q', 'HEAD'], session, [0, 1]);
	return result.status === 0 ? firstLine(result.stdout) : null;
}

/**
 * @param {GitSession} worktreeSession
 * @returns {string[]}
 */
function readUncleanPaths(worktreeSession) {
	return parseStatusPaths(
		runGit(
			[
				'--no-optional-locks',
				'status',
				'--porcelain=v1',
				'-z',
				'--untracked-files=all',
				'--ignore-submodules=none',
				'--no-renames',
			],
			worktreeSession,
		).stdout,
	);
}

/**
 * @param {string} branch
 * @param {string | null} baseRef
 * @param {GitSession} session
 * @returns {boolean | null}
 */
function readIsMerged(branch, baseRef, session) {
	const records = runGit(
		['for-each-ref', '--format=%(refname)%00%(objectname)', 'refs/heads/'],
		session,
	)
		.stdout.split('\n')
		.filter((record) => record !== '')
		.map((record) => record.split('\0'));
	const baseTip = baseRef === null ? undefined : tipOf(records, baseRef);
	const branchTip = tipOf(records, `refs/heads/${branch}`);
	if (baseTip === undefined || branchTip === undefined) {
		return null;
	}
	return (
		runGit(['merge-base', '--is-ancestor', branchTip, baseTip], session, [0, 1])
			.status === 0
	);
}

/**
 * @param {string[][]} records Each `[ref name, object name]`.
 * @param {string} ref
 * @returns {string | undefined}
 */
function tipOf(records, ref) {
	return records.find(([name]) => name === ref)?.[1];
}

/**
 * @param {string} target
 * @returns {boolean} Whether the entry itself, not followed if a link, is a folder.
 */
function isDirectory(target) {
	try {
		return lstatSync(target).isDirectory();
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
			return false;
		}
		throw error;
	}
}

/**
 * @param {string[]} args Git's arguments after its fixed options.
 * @param {GitSession} session
 * @param {number[]} [okStatuses] The exit statuses that are not a failure.
 */
function runGit(args, session, okStatuses = [0]) {
	return spawnGit([...GIT_OPTIONS, ...args], args, session, okStatuses);
}

/**
 * Runs git by argument list, found by `PATH`, its output captured; throws the
 * failed call's cause where it exits with a status outside `okStatuses`, is
 * killed by a signal or cannot be started.
 *
 * @param {string[]} argv
 * @param {string[]} described The arguments the cause names.
 * @param {GitSession} session
 * @param {number[]} okStatuses
 */
function spawnGit(argv, described, session, okStatuses) {
	const result = spawnSync('git', argv, {
		cwd: session.cwd,
		env: session.environment,
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
	if (result.status === null || !okStatuses.includes(result.status)) {
		const stderrLine = firstLine(result.stderr ?? '');
		const cause =
			stderrLine !== ''
				? stderrLine
				: result.signal !== null
					? `signal ${result.signal}`
					: (result.error?.message ?? `exit status ${result.status}`);
		throw new Error(`git ${described.join(' ')} failed: ${cause}`);
	}
	return result;
}

/**
 * @param {readonly WorktreeRefusal[]} refusals
 * @returns {3}
 */
function refuse(refusals) {
	process.stdout.write(refusals.flatMap(printRefusal).join(''));
	return 3;
}

/**
 * @param {WorktreeRefusal} refusal
 * @returns {string[]}
 */
function printRefusal(refusal) {
	return [
		printedLine(`refused (${refusal.kind}): ${refusal.failure}`),
		printedLine(`  fix: ${refusal.fix}`),
	];
}

/**
 * @param {string} text
 * @returns {string} One printed line: prefixed, escaped whole, line-fed.
 */
function printedLine(text) {
	return `${escapeText(`${LINE_PREFIX}${text}`)}\n`;
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	return text.split('\n')[0];
}

/**
 * @param {string} text
 * @returns {string} The text wrapped in `'` for a POSIX shell.
 */
function quoteForShell(text) {
	return `'${text.replaceAll("'", "'\\''")}'`;
}
