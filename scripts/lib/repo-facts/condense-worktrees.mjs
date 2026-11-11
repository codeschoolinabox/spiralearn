/**
 * The oracle's worktree lines, condensed (scripts/DOCS.md § Measured-facts
 * oracle): the agent worktrees under `.worktrees/` with their branches, and
 * the local branches merged into HEAD's branch that no worktree holds. Pure:
 * it reads its argument and changes nothing.
 *
 * The README's rule (scripts/README.md § Measured-facts oracle, **worktree
 * lines**): "each worktree registered under this checkout's `.worktrees/` …
 * with its branch, one git marks prunable included (its folder gone) …; and
 * each local branch merged into HEAD's branch, HEAD's own branch and any
 * branch a worktree has checked out left out … A git exit other than 0 is a
 * failure value under the same label, never `none`." Exactly:
 *
 * **The listing.** `worktreeList` is git's `-z` form, split at NUL only, and
 * no attribute is trimmed, so a `\n` or `\r` stays part of its attribute — a
 * path holding a line break, a `locked` reason, which `-z` leaves unquoted,
 * or a `prunable` one. An attribute starting `worktree ` opens a record, its
 * path the rest of that attribute; each later attribute up to the next such one
 * belongs to that record; attributes before the first are ignored. A record's
 * branch is the rest of its first attribute starting `branch `, or none; it is
 * prunable where one of its attributes is exactly `prunable` or starts
 * `prunable `. Every other attribute (`HEAD <sha>`, `bare`, `locked`, the
 * empty one git writes after each record) is ignored.
 *
 * **`worktrees`.** `worktreeListStatus` other than `0` →
 * `{ failure: 'git worktree list --porcelain -z exited <n>' }`. Otherwise each
 * record whose path starts with the prefix — `topLevel`, less one trailing
 * `/` where it ends in one, then `/.worktrees/` — and is longer than it, in
 * the listing's order, as one string: its path with that `topLevel` part and
 * the `/` after it removed (so it starts `.worktrees/`); then ` on <branch>`,
 * `<branch>` less a leading `refs/heads/` and any other ref in full, or
 * ` detached` where the record has no branch; then ` (prunable)` where it is
 * prunable. `[]` where none is kept; `lib/repo-facts/render-worktree-lines.mjs`
 * prints it as `none`.
 *
 * **`mergedBranches`**, the first that applies:
 *
 * 1. Either status other than `0` → `{ failure }`, naming each that failed, in
 *    this order, joined by `; `: `git worktree list --porcelain -z exited <n>`,
 *    `git branch --merged HEAD --format=%(refname) exited <n>`.
 * 2. `headRef` is `null` → `'detached'`, before any line is read: git's own
 *    `(HEAD detached at <sha>)` line, which it prints first whenever HEAD is
 *    detached, is never a foreign line.
 * 3. `mergedBranches` split at `\n`, no line trimmed, empty lines skipped: a
 *    line that does not start `refs/heads/`, or is only that →
 *    `{ failure: 'git branch --merged HEAD --format=%(refname) printed <line>, not a local branch' }`
 *    for the first such line, `<line>` as given (no false zero).
 * 4. Otherwise each line, in its order, that is neither `headRef` nor any
 *    record's branch — a prunable record and one outside `.worktrees/`
 *    included — as its name less `refs/heads/`. `[]` where none is left.
 *
 * `<n>` is the status as `String` writes it. The caller escapes every line it
 * prints.
 *
 * @typedef {import('./types.mjs').WorktreeFactsInput} WorktreeFactsInput
 * @typedef {import('./types.mjs').WorktreeLines} WorktreeLines
 */

const NUL = '\u0000';
const WORKTREE_ATTRIBUTE = 'worktree ';
const BRANCH_ATTRIBUTE = 'branch ';
const PRUNABLE_ATTRIBUTE = 'prunable';
const LOCAL_BRANCH_PREFIX = 'refs/heads/';
const LIST_COMMAND = 'git worktree list --porcelain -z';
const MERGED_COMMAND = 'git branch --merged HEAD --format=%(refname)';

/**
 * @param {WorktreeFactsInput} input
 * @returns {WorktreeLines}
 */
export default function condenseWorktrees(input) {
	const records = readRecords(input.worktreeList);
	return {
		worktrees: condenseAgentWorktrees(input, records),
		mergedBranches: condenseMergedBranches(input, records),
	};
}

/**
 * @param {WorktreeFactsInput} input
 * @param {ReturnType<typeof readRecords>} records
 * @returns {WorktreeLines['worktrees']}
 */
function condenseAgentWorktrees(input, records) {
	if (input.worktreeListStatus !== 0) {
		return { failure: failedListing(input) };
	}
	const base = withoutTrailingSlash(input.topLevel);
	const prefix = `${base}/.worktrees/`;
	return records
		.filter((record) => isUnder(record.path, prefix))
		.map((record) => describeAgentWorktree(record, base));
}

/**
 * @param {string} path
 * @param {string} prefix
 * @returns {boolean}
 */
function isUnder(path, prefix) {
	return path.startsWith(prefix) && path.length > prefix.length;
}

/**
 * @param {ReturnType<typeof readRecords>[number]} record
 * @param {string} base `topLevel` less one trailing slash.
 * @returns {string}
 */
function describeAgentWorktree(record, base) {
	const path = record.path.slice(base.length + 1);
	const branch =
		record.branch === null
			? 'detached'
			: `on ${withoutLocalBranchPrefix(record.branch)}`;
	const prunable = record.prunable ? ' (prunable)' : '';
	return `${path} ${branch}${prunable}`;
}

/**
 * @param {WorktreeFactsInput} input
 * @param {ReturnType<typeof readRecords>} records
 * @returns {WorktreeLines['mergedBranches']}
 */
function condenseMergedBranches(input, records) {
	const failures = failedCalls(input);
	if (failures.length > 0) {
		return { failure: failures.join('; ') };
	}
	if (input.headRef === null) {
		return 'detached';
	}
	const lines = input.mergedBranches.split('\n').filter(isNotEmpty);
	const foreign = lines.find((line) => !isLocalBranch(line));
	if (foreign !== undefined) {
		return {
			failure: `${MERGED_COMMAND} printed ${foreign}, not a local branch`,
		};
	}
	// A record with no branch adds `null`, which no line equals.
	const held = new Set([
		input.headRef,
		...records.map((record) => record.branch),
	]);
	return lines.filter((line) => !held.has(line)).map(withoutLocalBranchPrefix);
}

/**
 * @param {WorktreeFactsInput} input
 * @returns {string[]}
 */
function failedCalls(input) {
	const failures = [];
	if (input.worktreeListStatus !== 0) {
		failures.push(failedListing(input));
	}
	if (input.mergedStatus !== 0) {
		failures.push(`${MERGED_COMMAND} exited ${String(input.mergedStatus)}`);
	}
	return failures;
}

/**
 * @param {WorktreeFactsInput} input
 * @returns {string}
 */
function failedListing(input) {
	return `${LIST_COMMAND} exited ${String(input.worktreeListStatus)}`;
}

/**
 * @param {string} worktreeList
 * @returns {{ path: string, branch: string | null, prunable: boolean }[]}
 */
function readRecords(worktreeList) {
	/** @type {{ path: string, attributes: string[] }[]} */
	const opened = [];
	for (const attribute of worktreeList.split(NUL)) {
		if (attribute.startsWith(WORKTREE_ATTRIBUTE)) {
			opened.push({
				path: attribute.slice(WORKTREE_ATTRIBUTE.length),
				attributes: [],
			});
		} else if (opened.length > 0) {
			opened[opened.length - 1].attributes.push(attribute);
		}
	}
	return opened.map(readRecord);
}

/**
 * @param {{ path: string, attributes: string[] }} opened
 * @returns {{ path: string, branch: string | null, prunable: boolean }}
 */
function readRecord({ path, attributes }) {
	const branchAttribute = attributes.find((attribute) =>
		attribute.startsWith(BRANCH_ATTRIBUTE),
	);
	return {
		path,
		branch:
			branchAttribute === undefined
				? null
				: branchAttribute.slice(BRANCH_ATTRIBUTE.length),
		prunable: attributes.some(isPrunable),
	};
}

/**
 * @param {string} attribute
 * @returns {boolean}
 */
function isPrunable(attribute) {
	return (
		attribute === PRUNABLE_ATTRIBUTE ||
		attribute.startsWith(`${PRUNABLE_ATTRIBUTE} `)
	);
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isNotEmpty(line) {
	return line !== '';
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isLocalBranch(line) {
	return (
		line.startsWith(LOCAL_BRANCH_PREFIX) &&
		line.length > LOCAL_BRANCH_PREFIX.length
	);
}

/**
 * @param {string} ref
 * @returns {string}
 */
function withoutLocalBranchPrefix(ref) {
	return ref.startsWith(LOCAL_BRANCH_PREFIX)
		? ref.slice(LOCAL_BRANCH_PREFIX.length)
		: ref;
}

/**
 * @param {string} path
 * @returns {string}
 */
function withoutTrailingSlash(path) {
	return path.endsWith('/') ? path.slice(0, -1) : path;
}
