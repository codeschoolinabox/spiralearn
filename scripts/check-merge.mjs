#!/usr/bin/env node
/**
 * The merge check's thin entry (scripts/DOCS.md § Merge check): Read → Inspect
 * → Judge → Run steps → Judge steps → Re-inspect → Judge again → Report.
 * Every process and git touch lives here; the pure functions live in
 * lib/check-merge/, and the step outcomes' judgement is the pre-push hook's
 * (lib/pre-push/judge-fallback.mjs). Run from the merging branch's own
 * worktree as `node scripts/check-merge.mjs <base>`. It catches every error it
 * did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `check-merge: `; its text passes whole through
 *   the escape step (lib/shared/escape-text.mjs), then a line feed is added.
 *   Everything goes to stdout — the banner, refusals, step summaries and the
 *   verdict — but the cause of exit 2, which goes to stderr. Every exit 1 or 3
 *   ends stdout with the line `check-merge: not ready`. Exit status is set (`process.exitCode`), never
 *   forced. The merge steps' own output streams through unchanged (inherited
 *   stdio).
 * - **Read** — `parseMergeArguments(process.argv.slice(2))`; refused → its
 *   refusal printed as below, exit 3, before git is asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars`, run bare (no
 *   option before `rev-parse`) with the inherited environment (a failure fails
 *   closed, exit 2); its output, split on whitespace, the names; then
 *   `isolateGitEnvironment(process.env, names)`: every later git call and every
 *   merge step runs in it. Every git call is `git --no-replace-objects -c
 *   core.fsmonitor=false <args…>` by argument list, never a shell.
 * - **Inspect** — `git rev-parse --show-toplevel` (its first line, the top
 *   level every later call and step runs in; outside a repository it fails,
 *   exit 2); then the merge facts:
 *   - `branchRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached); anything else fails.
 *   - `headSha` — `git rev-parse --verify --end-of-options HEAD^{commit}`, its
 *     first line (no commit yet fails).
 *   - `baseSha` — from `git for-each-ref --format=%(refname)%00%(objectname)
 *     refs/heads/`: the object name of the one record whose ref name equals
 *     `refs/heads/<base>` exactly, compared as strings; `null` when none does.
 *     Never `rev-parse` or `show-ref` on the name: revision syntax, a glob or a
 *     prefix never resolves, and a missing branch is no git failure.
 *   - `isInside` / `isMerged` — `null` when `baseSha` is; else
 *     `git merge-base --is-ancestor <baseSha> <headSha>` and
 *     `… <headSha> <baseSha>`: exit 0 → `true`, exit 1 → `false`, anything
 *     else fails.
 *   - `flags` — where `isInside` is `true` and `isMerged` is `false`, the
 *     paths of one call, `diff-tree -r -z --name-status --find-renames=100%
 *     --ignore-submodules=none <baseSha> <headSha>`, less each `D` record and
 *     each `R100` record (a move that leaves the content unchanged is no
 *     touch: DEV.md § No task references in module docs or code), each kept
 *     where `isInScope` (lib/check-provenance/is-in-scope.mjs) holds and the
 *     worktree has a regular file there, read as UTF-8 and given to `findFlags`
 *     (lib/check-provenance/find-flags.mjs), concatenated in git's order; `[]`
 *     otherwise, and no call is made. A read error other than no regular file
 *     there is one it did not expect.
 *   - `uncleanPaths` — `parseStatusPaths` of `git --no-optional-locks status
 *     --porcelain=v1 -z --untracked-files=all --ignore-submodules=none
 *     --no-renames` (the `--no-optional-locks` is git's own option, placed
 *     before `status` beside the other two).
 *
 *   A git call that fails — a non-zero exit it does not name above, a
 *   signal, or a git that could not be started — fails closed: exit 2, its
 *   cause `git <its arguments after `--no-replace-objects -c
 *   core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`, or, where that line is empty, `signal <its
 *   name>`, the spawn error's message, or `exit status <n>`.
 * - **Judge** — `judgeMergeState(facts)`; refused → every refusal printed,
 *   exit 3.
 * - **Run steps** — the banner (stdout), `check-merge: <branchRef> at
 *   <headSha> into refs/heads/<base> at <baseSha>`; then each of `MERGE_STEPS`
 *   in order, `spawnSync(command[0], command.slice(1))` with inherited stdio,
 *   the top level as its working directory and the step environment (§ Tooling
 *   tests below), stopping after the first blocking step that does not pass;
 *   each step not run gets a `null` outcome; a step's outcome is its `{ status,
 *   signal }` (a spawn error, such as a missing `npm`, gives status `null`).
 * - **Tooling tests** — after the banner, one git call, `diff-tree -r -z
 *   --name-only --no-renames --ignore-submodules=none <baseSha> <headSha>`
 *   (both are object names git printed, never starting with `-`, so no
 *   `--end-of-options`; a SHA-256 repository prints 64-hex; a failure fails
 *   closed, exit 2), its output split on NUL with the empty fields dropped, into
 *   `findToolingPath` (lib/check-merge/find-tooling-path.mjs); one line,
 *   `tooling tests: run — the branch changes <path>` or `tooling tests:
 *   skipped — the branch changes nothing under scripts/, .claude/,
 *   eslint-rules/, .github/, .husky/, vitest-stubs/, patches/ or at the top
 *   level`. Every merge step's environment is then the isolated environment
 *   plus `CI=true`, plus `CHECK_MERGE_TOOLING_TESTS=skip` when skipped, and
 *   with `CHECK_MERGE_TOOLING_TESTS` deleted when run: an inherited copy never
 *   decides.
 * - **Judge steps** — `judgeFallback(outcomes)`: each summary line printed
 *   (stdout) as `check-merge: step <line>`; exit code 1 → exit 1.
 * - **Re-inspect and judge again** — the merge facts read again, as in
 *   Inspect, at the same top level and in the same environment (neither read
 *   again) — but `flags`, which is `[]` there with no call made: with the tips
 *   unmoved and the worktree clean, the files are the ones judged before the
 *   steps; `judgeMergeState(facts, tips)` with the tips the first judgement
 *   gave; refused → every refusal printed, exit 3.
 * - **Report** — on stdout, `check-merge: ready — <branchRef> at <headSha>,
 *   base refs/heads/<base> at <baseSha>`, then `check-merge: merge with: git
 *   merge --no-ff <quoted branchRef>`, the full ref quoted for a POSIX shell:
 *   wrapped in `'`, each `'` inside it written `'\''`; exit 0.
 * - **A refusal** prints two lines on stdout: `check-merge: refused
 *   (<kind>): <failure>` and `check-merge:   fix: <fix>`.
 * - **Exit 2** prints `check-merge: could not run: <cause>` on stderr, the cause
 *   cut to its first line; an error it did not expect gives its message as the
 *   cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import judgeMergeState from './lib/check-merge/judge-merge-state.mjs';
import findToolingPath from './lib/check-merge/find-tooling-path.mjs';
import MERGE_STEPS from './lib/check-merge/merge-steps.mjs';
import parseMergeArguments from './lib/check-merge/parse-merge-arguments.mjs';
import parseStatusPaths from './lib/check-merge/parse-status-paths.mjs';
import findFlags from './lib/check-provenance/find-flags.mjs';
import isInScope from './lib/check-provenance/is-in-scope.mjs';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import judgeFallback from './lib/pre-push/judge-fallback.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/** @typedef {import('./lib/check-merge/types.mjs').MergeFacts} MergeFacts */
/** @typedef {import('./lib/check-merge/types.mjs').MergeRefusal} MergeRefusal */
/** @typedef {import('./lib/check-merge/types.mjs').ExpectedTips} ExpectedTips */
/** @typedef {import('./lib/check-merge/types.mjs').ExitCode} ExitCode */
/** @typedef {import('./lib/pre-push/types.mjs').StepOutcome} StepOutcome */
/**
 * @typedef {object} GitContext Where and under what environment every git call
 *   and merge step runs.
 * @property {string | undefined} cwd The worktree's top level; `undefined`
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

const STATUS_ARGUMENTS = Object.freeze([
	'--no-optional-locks',
	'status',
	'--porcelain=v1',
	'-z',
	'--untracked-files=all',
	'--ignore-submodules=none',
	'--no-renames',
]);

// WHY large: `git status` lists every untracked file, and spawnSync's default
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
 * @returns {ExitCode}
 */
function runCheck(args) {
	const invocation = parseMergeArguments(args);
	if (!invocation.ok) {
		return printNotReady(3, [invocation.refusal]);
	}
	const { base } = invocation.invocation;

	const environment = isolateGitEnvironment(
		process.env,
		readLocalVariableNames(),
	);
	const topLevel = readTopLevel(environment);
	/** @type {GitContext} */
	const context = { cwd: topLevel, environment };

	const judgement = judgeMergeState(readMergeFacts(base, context));
	if (judgement.kind === 'refused') {
		return printNotReady(3, judgement.refusals);
	}
	const { tips } = judgement;

	printLine(
		`${tips.branchRef} at ${tips.headSha} into refs/heads/${base} at ${tips.baseSha}`,
	);
	const stepEnvironment = readStepEnvironment(tips, context);
	const fallback = judgeFallback(runMergeSteps(context, stepEnvironment));
	fallback.summary.forEach(printStepSummary);
	if (fallback.exitCode === 1) {
		return printNotReady(1, []);
	}

	const rejudgement = judgeMergeState(
		readMergeFacts(base, context, false),
		tips,
	);
	if (rejudgement.kind === 'refused') {
		return printNotReady(3, rejudgement.refusals);
	}
	printReady(tips, base);
	return 0;
}

/**
 * Reads the branch's changed paths, prints whether the tooling tests run, and
 * builds the environment every merge step gets.
 *
 * @param {ExpectedTips} tips
 * @param {GitContext} context
 * @returns {Record<string, string | undefined>}
 */
function readStepEnvironment(tips, context) {
	const { stdout } = runGit(
		[
			'diff-tree',
			'-r',
			'-z',
			'--name-only',
			'--no-renames',
			'--ignore-submodules=none',
			tips.baseSha,
			tips.headSha,
		],
		context,
	);
	const toolingPath = findToolingPath(
		stdout.split('\0').filter((field) => field !== ''),
	);
	// WHY the variable is set or deleted, never passed through: an inherited
	// copy must not decide whether the scripts/ tests run.
	const rest = { ...context.environment };
	delete rest.CHECK_MERGE_TOOLING_TESTS;
	if (toolingPath === null) {
		printLine(
			'tooling tests: skipped — the branch changes nothing under scripts/, .claude/, eslint-rules/, .github/, .husky/, vitest-stubs/, patches/ or at the top level',
		);
		return { ...rest, CI: 'true', CHECK_MERGE_TOOLING_TESTS: 'skip' };
	}
	printLine(`tooling tests: run — the branch changes ${toolingPath}`);
	return { ...rest, CI: 'true' };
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
 * @param {string} base
 * @param {GitContext} context
 * @param {boolean} [withFlags] `false` on the re-inspection: no read, `flags`
 *   is `[]`.
 * @returns {MergeFacts}
 */
function readMergeFacts(base, context, withFlags = true) {
	const headSha = firstLine(
		runGit(
			['rev-parse', '--verify', '--end-of-options', 'HEAD^{commit}'],
			context,
		).stdout,
	);
	const baseSha = readBaseSha(base, context);
	const branchRef = readBranchRef(context);
	const isInside =
		baseSha === null ? null : isAncestor(baseSha, headSha, context);
	const isMerged =
		baseSha === null ? null : isAncestor(headSha, baseSha, context);
	const uncleanPaths = parseStatusPaths(
		runGit(STATUS_ARGUMENTS, context).stdout,
	);
	// WHY gated: the re-inspection and a branch the merge cannot take read no
	// files; the tips unmoved and the worktree clean, the files are the ones
	// already judged.
	const flags =
		withFlags && baseSha !== null && isInside === true && isMerged === false
			? readFlags(baseSha, headSha, context)
			: [];
	return {
		base,
		branchRef,
		headSha,
		baseSha,
		isInside,
		isMerged,
		uncleanPaths,
		flags,
	};
}

/**
 * The task references in the files the branch touches: its changed paths, less
 * deletions and content-preserving moves, each in scope and a regular file in
 * the worktree, read as UTF-8, in git's order.
 *
 * @param {string} baseSha
 * @param {string} headSha
 * @param {GitContext} context
 * @returns {import('./lib/check-provenance/types.mjs').Flag[]}
 */
function readFlags(baseSha, headSha, context) {
	const { stdout } = runGit(
		[
			'diff-tree',
			'-r',
			'-z',
			'--name-status',
			'--find-renames=100%',
			'--ignore-submodules=none',
			baseSha,
			headSha,
		],
		context,
	);
	// WHY the fallback: `cwd` is `undefined` only for the call that finds the
	// top level, which has run by now; it only narrows the type.
	const topLevel = context.cwd ?? '';
	return parseNameStatus(stdout)
		.filter(isInScope)
		.filter((touched) => isRegularFile(path.join(topLevel, touched)))
		.flatMap((touched) =>
			findFlags(touched, readFileSync(path.join(topLevel, touched), 'utf8')),
		);
}

/**
 * Parses `--name-status -z` output — a status, NUL, a path, NUL; an `R` or `C`
 * status is followed by two paths — into the paths the branch touches: each
 * record's last path, less `D` and `R100` records.
 *
 * @param {string} stdout
 * @returns {string[]}
 */
function parseNameStatus(stdout) {
	const fields = stdout.split('\0').filter((field) => field !== '');
	/** @type {string[]} */
	const touched = [];
	let index = 0;
	while (index < fields.length) {
		const status = fields[index];
		const count = status.startsWith('R') || status.startsWith('C') ? 2 : 1;
		const last = fields[index + count];
		index += 1 + count;
		if (status !== 'D' && status !== 'R100') {
			touched.push(last);
		}
	}
	return touched;
}

/**
 * @param {string} file
 * @returns {boolean} Whether a regular file, not a link, sits there; any other
 *   error is one it did not expect.
 */
function isRegularFile(file) {
	try {
		return lstatSync(file).isFile();
	} catch (error) {
		// WHY these two: nothing, or a file where a directory was, is "no regular
		// file there"; a permission error is one it did not expect.
		const isAbsent =
			error instanceof Error &&
			'code' in error &&
			(error.code === 'ENOENT' || error.code === 'ENOTDIR');
		if (isAbsent) {
			return false;
		}
		throw error;
	}
}

/**
 * @param {GitContext} context
 * @returns {string | null} `null` when HEAD is detached.
 */
function readBranchRef(context) {
	const { status, stdout } = runGit(
		['symbolic-ref', '-q', 'HEAD'],
		context,
		[0, 1],
	);
	return status === 0 ? firstLine(stdout) : null;
}

// WHY a listing and a string comparison: `rev-parse` and `show-ref` read
// revision syntax, globs and prefixes, which would judge another commit, or
// another branch, as the base; a missing branch is no git failure here.
/**
 * @param {string} base
 * @param {GitContext} context
 * @returns {string | null}
 */
function readBaseSha(base, context) {
	const { stdout } = runGit(
		['for-each-ref', '--format=%(refname)%00%(objectname)', 'refs/heads/'],
		context,
	);
	const records = stdout
		.split('\n')
		.filter((line) => line !== '')
		.map((line) => line.split('\0'));
	const record = records.find(([refName]) => refName === `refs/heads/${base}`);
	return record === undefined ? null : record[1];
}

/**
 * @param {string} ancestor
 * @param {string} descendant
 * @param {GitContext} context
 * @returns {boolean}
 */
function isAncestor(ancestor, descendant, context) {
	const { status } = runGit(
		['merge-base', '--is-ancestor', ancestor, descendant],
		context,
		[0, 1],
	);
	return status === 0;
}

/**
 * @param {readonly string[]} args The arguments after git's own fixed options.
 * @param {GitContext} context
 * @param {readonly number[]} [acceptedStatuses] The exit statuses that are
 *   answers, not failures.
 * @returns {{ status: number | null, stdout: string }}
 */
function runGit(args, context, acceptedStatuses = [0]) {
	const result = spawnSync('git', [...GIT_PREFIX, ...args], {
		cwd: context.cwd,
		env: context.environment,
		encoding: 'utf8',
		maxBuffer: MAX_BUFFER,
	});
	assertGitStatus(result, args, acceptedStatuses);
	return { status: result.status, stdout: result.stdout };
}

/**
 * A git call that fails — a status that is no answer, a signal, or a git that
 * could not be started — fails closed.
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
 * @param {GitContext} context
 * @param {Record<string, string | undefined>} stepEnvironment
 * @returns {StepOutcome[]}
 */
function runMergeSteps(context, stepEnvironment) {
	/** @type {StepOutcome[]} */
	const outcomes = [];
	let isStopped = false;
	for (const step of MERGE_STEPS) {
		if (isStopped) {
			outcomes.push({ step, outcome: null });
			continue;
		}
		const result = spawnSync(step.command[0], step.command.slice(1), {
			cwd: context.cwd,
			env: stepEnvironment,
			stdio: 'inherit',
		});
		const outcome = { status: result.status, signal: result.signal };
		outcomes.push({ step, outcome });
		isStopped = step.blocking && !hasPassed(outcome);
	}
	return outcomes;
}

/** @param {{ status: number | null, signal: string | null }} outcome */
function hasPassed(outcome) {
	return outcome.status === 0 && outcome.signal === null;
}

/**
 * @param {ExpectedTips} tips
 * @param {string} base
 */
function printReady(tips, base) {
	printLine(
		`ready — ${tips.branchRef} at ${tips.headSha}, base refs/heads/${base} at ${tips.baseSha}`,
	);
	printLine(`merge with: git merge --no-ff ${quoteForShell(tips.branchRef)}`);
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
 * @param {1 | 3} exitCode
 * @param {readonly MergeRefusal[]} refusals
 * @returns {1 | 3}
 */
function printNotReady(exitCode, refusals) {
	refusals.forEach(printRefusal);
	printLine('not ready');
	return exitCode;
}

/** @param {MergeRefusal} refusal */
function printRefusal(refusal) {
	printLine(`refused (${refusal.kind}): ${refusal.failure}`);
	printLine(`  fix: ${refusal.fix}`);
}

/** @param {string} summaryLine */
function printStepSummary(summaryLine) {
	printLine(`step ${summaryLine}`);
}

/** @param {string} text */
function printLine(text) {
	process.stdout.write(`${escapeText(`check-merge: ${text}`)}\n`);
}

/** @param {unknown} error */
function printCouldNotRun(error) {
	const message = error instanceof Error ? error.message : String(error);
	process.stderr.write(
		`${escapeText(`check-merge: could not run: ${firstLine(message)}`)}\n`,
	);
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	return text.split('\n')[0];
}
