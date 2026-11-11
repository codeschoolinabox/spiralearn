/**
 * The oracle's two worktree lines as the values it prints, from its four git
 * calls as run (scripts/DOCS.md § Measured-facts oracle). Pure: it reads its
 * argument and changes nothing. It returns `WorktreeValues`, the printed
 * strings — not the condenser's `WorktreeLines`.
 *
 * The README's rule (scripts/README.md § Measured-facts oracle, **worktree
 * lines**): "Each prints `none` when empty; detached, the second prints that
 * HEAD is on no branch. A git exit other than 0 is a failure value under the
 * same label, never `none`." Exactly, in this order:
 *
 * 1. **Each line's calls, answered or not.** A call is answered where its
 *    `status` is `0`, and `head` where it is `0` or `1` (`1` → `headRef`
 *    `null`, detached); any other status, `null` included, is a call that
 *    failed. `worktrees` rests on `topLevel` and `list`; `mergedBranches` on
 *    `head`, `list` and `merged`.
 * 2. **The condenser, called once** (`lib/repo-facts/condense-worktrees.mjs`):
 *    `topLevel` is `topLevel`'s stdout up to its first `\n`, or `''` where it
 *    failed; `headRef` is `head`'s stdout up to its first `\n` where it exited
 *    `0`, and `null` where it exited `1` or failed; `worktreeList` and
 *    `mergedBranches` are `list`'s and `merged`'s stdout, or `''` where that
 *    call failed; both statuses are `0`. Its output is read only for a line
 *    whose calls all answered, so the condenser's own status-failure text is
 *    never printed: where `list` exits `128` with stderr `fatal: x`, both
 *    values are `FAILED TO RUN: git worktree list --porcelain -z exited 128:
 *    fatal: x`.
 * 3. **Escaping, before any join.** Each list item, and each failure's text,
 *    passes through `lib/shared/escape-text.mjs` before it is joined —
 *    `formatFacts` escapes nothing, and splits a value at a raw `\n` to print
 *    it as a block. A failed call's text is `<command> exited <n>: <line>`:
 *    `<command>` its command below, `<n>` its status as `String` writes it or
 *    `no status` where it is `null`, `<line>` its stderr up to the first `\n`,
 *    and `: <line>` left off where stderr is empty. The condenser's
 *    `{ failure }` — only the merged line's foreign line, at exit `0` — is
 *    escaped the same way.
 * 4. **The join**, for either value alike: a line with a failed call is
 *    `FAILED TO RUN: ` and then the texts of the calls it rests on that
 *    failed, in the order `topLevel`, `head`, `list`, `merged`, joined by
 *    `; `. Otherwise the condenser's value for it: a list → its items joined
 *    at `\n`, or `none` where it is empty; `'detached'` → `HEAD is on no
 *    branch`; `{ failure }` → its text, never after `FAILED TO RUN: `. The
 *    only raw control character a value holds is the `\n` between items.
 *
 * The commands: `topLevel` `git rev-parse --show-toplevel`; `head`
 * `git symbolic-ref -q HEAD`; `list` `git worktree list --porcelain -z`;
 * `merged` `git branch --merged HEAD --format=%(refname)`.
 *
 * @typedef {import('./types.mjs').WorktreeRuns} WorktreeRuns
 * @typedef {import('./types.mjs').WorktreeValues} WorktreeValues
 * @typedef {import('./types.mjs').GitRun} GitRun
 * @typedef {import('./types.mjs').WorktreeLines} WorktreeLines
 * @typedef {keyof WorktreeRuns} CallName
 */

import escapeText from '../shared/escape-text.mjs';
import condenseWorktrees from './condense-worktrees.mjs';

const FAILED_PREFIX = 'FAILED TO RUN: ';
const NO_STATUS = 'no status';
const EMPTY_LIST = 'none';
const DETACHED_TEXT = 'HEAD is on no branch';

/** @type {Record<CallName, string>} */
const COMMANDS = {
	topLevel: 'git rev-parse --show-toplevel',
	head: 'git symbolic-ref -q HEAD',
	list: 'git worktree list --porcelain -z',
	merged: 'git branch --merged HEAD --format=%(refname)',
};

// `head` answers at exit 1 (detached) as well as 0.
/** @type {Record<CallName, readonly (number | null)[]>} */
const ANSWERING_STATUSES = {
	topLevel: [0],
	head: [0, 1],
	list: [0],
	merged: [0],
};

/** @type {CallName[]} */
const WORKTREES_REST_ON = ['topLevel', 'list'];
/** @type {CallName[]} */
const MERGED_BRANCHES_REST_ON = ['head', 'list', 'merged'];

/**
 * @param {WorktreeRuns} runs
 * @returns {WorktreeValues}
 */
export default function renderWorktreeLines(runs) {
	const lines = condenseWorktrees({
		topLevel: isAnswered('topLevel', runs.topLevel)
			? firstLine(runs.topLevel.stdout)
			: '',
		headRef: runs.head.status === 0 ? firstLine(runs.head.stdout) : null,
		worktreeList: isAnswered('list', runs.list) ? runs.list.stdout : '',
		worktreeListStatus: 0,
		mergedBranches: isAnswered('merged', runs.merged) ? runs.merged.stdout : '',
		mergedStatus: 0,
	});
	return {
		worktrees: renderLine(WORKTREES_REST_ON, runs, lines.worktrees),
		mergedBranches: renderLine(
			MERGED_BRANCHES_REST_ON,
			runs,
			lines.mergedBranches,
		),
	};
}

/**
 * @param {CallName[]} restsOn
 * @param {WorktreeRuns} runs
 * @param {WorktreeLines[keyof WorktreeLines]} condensed
 * @returns {string}
 */
function renderLine(restsOn, runs, condensed) {
	const failures = restsOn
		.filter((call) => !isAnswered(call, runs[call]))
		.map((call) => escapeText(describeFailure(call, runs[call])));
	if (failures.length > 0) {
		return `${FAILED_PREFIX}${failures.join('; ')}`;
	}
	return renderCondensed(condensed);
}

/**
 * @param {WorktreeLines[keyof WorktreeLines]} condensed
 * @returns {string}
 */
function renderCondensed(condensed) {
	if (condensed === 'detached') {
		return DETACHED_TEXT;
	}
	if ('failure' in condensed) {
		return escapeText(condensed.failure);
	}
	return condensed.length === 0
		? EMPTY_LIST
		: condensed.map(escapeText).join('\n');
}

/**
 * @param {CallName} call
 * @param {GitRun} run
 * @returns {boolean}
 */
function isAnswered(call, run) {
	return ANSWERING_STATUSES[call].includes(run.status);
}

/**
 * @param {CallName} call
 * @param {GitRun} run
 * @returns {string}
 */
function describeFailure(call, run) {
	const status = run.status === null ? NO_STATUS : String(run.status);
	const reason = run.stderr === '' ? '' : `: ${firstLine(run.stderr)}`;
	return `${COMMANDS[call]} exited ${status}${reason}`;
}

/**
 * @param {string} text
 * @returns {string}
 */
function firstLine(text) {
	const end = text.indexOf('\n');
	return end === -1 ? text : text.slice(0, end);
}
