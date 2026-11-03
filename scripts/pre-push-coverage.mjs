#!/usr/bin/env node
/**
 * The push coverage check's thin entry (scripts/DOCS.md § Push coverage
 * check): Arguments → Inspect → Read commits → Trigger → Judge → Report. Every git
 * touch lives here; the pure functions live in lib/pre-push/, a message is
 * read by lib/check-commit-message/'s cleaning and settings-line finder, and a
 * commit change by the security trigger's own functions, one way. Run as
 * `node scripts/pre-push-coverage.mjs`, before a push.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** ends with a line feed; the report's lines come
 *   from `renderCoverageReport`, which escapes them; the cause of exit 1 goes
 *   to stderr as `push coverage: could not finish: <cause>`, the cause cut to
 *   its first line and passed through the escape step
 *   (lib/shared/escape-text.mjs). Exit status is set (`process.exitCode`),
 *   never forced.
 * - **Arguments** — any argument (`process.argv.length > 2`) → exit 1, the
 *   cause `the check takes no argument`; git is not asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars` (the inherited
 *   environment; its output split on whitespace), then
 *   `isolateGitEnvironment(process.env, names)`: every later git call and the
 *   trigger's reads run in it. Every git call is `git --no-replace-objects -c
 *   core.fsmonitor=false <args…>` by argument list, never a shell, at the top
 *   level `git rev-parse --show-toplevel` prints (outside a repository it
 *   fails, exit 1).
 * - **Inspect** — the branch, `git symbolic-ref -q HEAD` (git's status 1,
 *   detached → the check's exit 1, the cause `HEAD is detached: no branch to
 *   push`); its **short name** is that ref less its leading `refs/heads/`; its upstream, the first
 *   line of `git for-each-ref --format=%(upstream) <branch ref>`, the base ref
 *   when not empty; when empty, `git config --get branch.<short
 *   name>.merge` (git's status 1, none set → `refs/remotes/origin/main`; a
 *   value → the check's exit 1, never a fall back, the cause `the upstream
 *   branch.<short name>.merge = <the value's first line> maps to no ref`); the base's commit, `git
 *   rev-parse --verify --quiet --end-of-options <base ref>^{commit}` (any
 *   failure → exit 1, naming the ref: a configured upstream naming no commit
 *   ends the check, never falls back); HEAD's commit, `git rev-parse --verify
 *   --end-of-options HEAD^{commit}`; the range, `git rev-list --topo-order
 *   --reverse <base commit>..<HEAD commit>` (object names, never ref names),
 *   oldest first, parents before their children.
 * - **Read commits** — for each SHA, `git cat-file commit <sha>` (never `git
 *   log` or `git show`, which can start a signature check), then
 *   `parseCommitObject`; `cleanMessage(rawMessage)`; `readCommitDials(body)`
 *   — no other line of the body is read; the subject is `subjectLines[0]`, or
 *   the empty string when there is none. A
 *   commit that cannot be read or parsed fails closed, exit 1.
 * - **Trigger** — for each commit with one parent or none whose dials are
 *   `{ kind: 'level', level: 'off' }`: `judgeTrigger(readChange({ kind:
 *   'commit', sha }, { cwd: <top level>, env: <the isolated environment> }))`
 *   → `{ result }`; a throw → `{ cause: <its message's first line> }`. Every
 *   other commit's trigger is `null`.
 * - **Judge** — `judgeCoverage(commits)` over the commit facts, in the range's
 *   order.
 * - **Report** — `renderCoverageReport(result, { baseRef, baseSha, headSha })`
 *   on stdout; exit 3 when `counts.listed + counts.owed` is above zero, else
 *   0 — from the counts, never from the printed text.
 * - **A git call that fails** — a non-zero exit it does not name above, or a
 *   signal — exit 1, its cause `git <its arguments after the two options,
 *   joined by spaces> failed: <the first line of its stderr>`.
 * - **Any error it did not expect** — exit 1, its message as the cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: it runs only as a child process of its process tests,
 *   which are its check; no unit test reaches it.
 */

import { spawnSync } from 'node:child_process';
import process from 'node:process';

import cleanMessage from './lib/check-commit-message/clean-message.mjs';
import isolateGitEnvironment from './lib/ci-act/isolate-git-environment.mjs';
import judgeCoverage from './lib/pre-push/judge-coverage.mjs';
import parseCommitObject from './lib/pre-push/parse-commit-object.mjs';
import readCommitDials from './lib/pre-push/read-commit-dials.mjs';
import readSecurityLines from './lib/pre-push/read-security-lines.mjs';
import renderCoverageReport from './lib/pre-push/render-coverage-report.mjs';
import judgeTrigger from './lib/security-trigger/judge-trigger.mjs';
import readChange from './lib/security-trigger/read-change.mjs';
import escapeText from './lib/shared/escape-text.mjs';

/** @typedef {import('./lib/pre-push/types.mjs').CommitFacts} CommitFacts */
/** @typedef {import('./lib/pre-push/types.mjs').CoverageRange} CoverageRange */
/** @typedef {import('./lib/pre-push/types.mjs').DialReading} DialReading */
/** @typedef {import('./lib/pre-push/types.mjs').TriggerReading} TriggerReading */
/**
 * @typedef {object} GitPlace Where a git call runs, and under what
 *   environment.
 * @property {string | undefined} cwd
 * @property {NodeJS.ProcessEnv} env
 *
 * @typedef {object} Inspection What Inspect reads: the range's bounds, and
 *   its commits' object names, oldest first.
 * @property {CoverageRange} range
 * @property {string[]} shas
 */

// WHY above the call: the entry runs as it loads, so a const declared below
// the call would not be initialized yet when the check reads it.
const CLEAN = 0;
const COULD_NOT_FINISH = 1;
const LISTED_OR_OWED = 3;
const DEFAULT_BASE_REF = 'refs/remotes/origin/main';
const BRANCH_REF_PREFIX = 'refs/heads/';

// WHY both: no configured file-system monitor runs, and no local replace ref
// swaps a commit's content after rev-parse has printed its original name.
const GIT_PREFIX = Object.freeze([
	'--no-replace-objects',
	'-c',
	'core.fsmonitor=false',
]);

runCheck();

function runCheck() {
	// Fails closed: nothing is printed on stdout until the whole range has been
	// read and judged.
	try {
		// 1. Arguments
		if (process.argv.length > 2) {
			throw new Error('the check takes no argument');
		}

		// 2. Inspect
		const place = findGitPlace();
		const { range, shas } = inspectRange(place);

		// 3. Read commits, and 4. Trigger
		const commits = shas.map((sha) => readCommit(sha, place));

		// 5. Judge: pure.
		const result = judgeCoverage(commits);

		// 6. Report: every line escaped; the status from the counts alone.
		process.stdout.write(`${renderCoverageReport(result, range)}\n`);
		process.exitCode =
			result.counts.listed + result.counts.owed > 0 ? LISTED_OR_OWED : CLEAN;
	} catch (error) {
		const cause = firstLine(causeOf(error));
		process.stderr.write(
			`${escapeText(`push coverage: could not finish: ${cause}`)}\n`,
		);
		process.exitCode = COULD_NOT_FINISH;
	}
}

/**
 * @returns {GitPlace} The isolated environment and the repository's top
 *   level, which every later git call and the trigger's reads run in.
 */
function findGitPlace() {
	// Run bare, with the inherited environment: the names it lists are the
	// ones to leave out of every later call's.
	const listArguments = ['rev-parse', '--local-env-vars'];
	const listing = requireStatus(
		listArguments,
		spawnGit(listArguments, { cwd: undefined, env: process.env }),
		[0],
	);
	const names = listing.stdout.split(/\s+/).filter(isNotEmpty);
	const env = isolateGitEnvironment(process.env, names);

	const topLevel = readGit(['rev-parse', '--show-toplevel'], {
		cwd: undefined,
		env,
	});
	return { cwd: firstLine(topLevel.stdout), env };
}

/**
 * @param {GitPlace} place
 * @returns {Inspection}
 */
function inspectRange(place) {
	const baseRef = readBaseRef(readBranchRef(place), place);
	const baseSha = readBaseSha(baseRef, place);
	const head = readGit(
		['rev-parse', '--verify', '--end-of-options', 'HEAD^{commit}'],
		place,
	);
	const headSha = firstLine(head.stdout);
	const rangeList = readGit(
		['rev-list', '--topo-order', '--reverse', `${baseSha}..${headSha}`],
		place,
	);
	return {
		range: { baseRef, baseSha, headSha },
		shas: rangeList.stdout.split('\n').filter(isNotEmpty),
	};
}

/**
 * @param {GitPlace} place
 * @returns {string} The branch HEAD is on, as its full ref.
 */
function readBranchRef(place) {
	const branch = readGit(['symbolic-ref', '-q', 'HEAD'], place, [0, 1]);
	if (branch.status === 1) {
		throw new Error('HEAD is detached: no branch to push');
	}
	return firstLine(branch.stdout);
}

/**
 * @param {string} branchRef
 * @param {GitPlace} place
 * @returns {string} The branch's upstream as a full ref, or the default base
 *   where it has none configured.
 */
function readBaseRef(branchRef, place) {
	const upstream = readGit(
		['for-each-ref', '--format=%(upstream)', branchRef],
		place,
	);
	const upstreamRef = firstLine(upstream.stdout);
	if (upstreamRef !== '') {
		return upstreamRef;
	}

	// An upstream configured but mapped to no ref ends the check: falling back
	// would judge the branch against a base the human did not set.
	const shortName = branchRef.startsWith(BRANCH_REF_PREFIX)
		? branchRef.slice(BRANCH_REF_PREFIX.length)
		: branchRef;
	const merge = readGit(
		['config', '--get', `branch.${shortName}.merge`],
		place,
		[0, 1],
	);
	if (merge.status === 1) {
		return DEFAULT_BASE_REF;
	}
	throw new Error(
		`the upstream branch.${shortName}.merge = ${firstLine(merge.stdout)} maps to no ref`,
	);
}

/**
 * @param {string} baseRef
 * @param {GitPlace} place
 * @returns {string} The base's commit.
 */
function readBaseSha(baseRef, place) {
	const base = runGit(
		[
			'rev-parse',
			'--verify',
			'--quiet',
			'--end-of-options',
			`${baseRef}^{commit}`,
		],
		place,
	);
	if (base.status !== 0) {
		throw new Error(`the base ${baseRef} names no commit`);
	}
	return firstLine(base.stdout);
}

/**
 * @param {string} sha
 * @param {GitPlace} place
 * @returns {CommitFacts}
 */
function readCommit(sha, place) {
	// `cat-file`, never `log` or `show`, which can start a signature check.
	const object = readGit(['cat-file', 'commit', sha], place);
	const { parents, rawMessage } = parseCommitObject(object.stdout);
	const { subjectLines = [], body } = cleanMessage(rawMessage);
	const dials = readCommitDials(body);
	return {
		sha,
		subject: subjectLines[0] ?? '',
		parents,
		dials,
		securityLines: readSecurityLines(body),
		trigger: readTrigger(sha, parents, dials, place),
	};
}

/**
 * @param {string} sha
 * @param {readonly string[]} parents
 * @param {DialReading} dials
 * @param {GitPlace} place
 * @returns {TriggerReading | null} `null` for a commit the trigger is not asked
 *   about: a merge, which it refuses, or one not at `off`.
 */
function readTrigger(sha, parents, dials, place) {
	if (parents.length > 1 || dials.kind !== 'level' || dials.level !== 'off') {
		return null;
	}
	try {
		const change = readChange({ kind: 'commit', sha }, place);
		return { result: judgeTrigger(change) };
	} catch (error) {
		return { cause: firstLine(causeOf(error)) };
	}
}

/**
 * @param {string[]} args The arguments after the two options every call opens
 *   with.
 * @param {GitPlace} place
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function runGit(args, place) {
	return spawnGit([...GIT_PREFIX, ...args], place);
}

/**
 * @param {string[]} gitArguments
 * @param {GitPlace} place
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function spawnGit(gitArguments, place) {
	return spawnSync('git', gitArguments, {
		cwd: place.cwd,
		env: place.env,
		encoding: 'utf8',
		maxBuffer: Infinity,
	});
}

/**
 * @param {string[]} args
 * @param {GitPlace} place
 * @param {number[]} [accepted] The exit statuses that are no failure.
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 * @throws {Error} When the call failed: a status not accepted, or a signal.
 */
function readGit(args, place, accepted = [0]) {
	return requireStatus(args, runGit(args, place), accepted);
}

/**
 * @param {string[]} args The call's arguments, named in the cause.
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @param {number[]} accepted
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function requireStatus(args, result, accepted) {
	if (result.status !== null && accepted.includes(result.status)) {
		return result;
	}
	const reason = result.error?.message ?? result.stderr;
	throw new Error(`git ${args.join(' ')} failed: ${firstLine(reason)}`);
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
 * @returns {boolean}
 */
function isNotEmpty(text) {
	return text !== '';
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function causeOf(error) {
	return error instanceof Error ? error.message : String(error);
}
