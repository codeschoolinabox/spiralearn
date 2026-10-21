/**
 * The push coverage check's Judge phase (scripts/DOCS.md § Push coverage
 * check): the range's commit facts into each commit's status and why, the
 * counts, and the lines that cover nothing. Pure.
 *
 * - **Levels** are ordered `off` < `diff` < `trace`. A commit is **at** a
 *   level when its dials are `{ kind: 'level', level }`; it has no level
 *   otherwise.
 * - **A line covers a commit** when its `lastVerdict` is not `null` and not
 *   `PAUSE`, its `namesRange` is `false`, the commit has a level (its dials
 *   are `{ kind: 'level' }`) at or below the line's level, and either
 *   - the line is of kind `pass` and the commit's own body holds it; or
 *   - the line is of kind `names`, another commit's body holds it, and one of
 *     its names starts the commit's full object name and no other commit's of
 *     the range, the holder's own included — a name two commits share covers
 *     neither.
 *
 *   A line of kind `other` covers nothing.
 * - **Status**, for each commit, the first that applies:
 *   1. two or more parents → `listed`, why `merge`;
 *   2. dials `no-settings-line`, `several`, `retired` or `no-level` → `listed`,
 *      why the same kind;
 *   3. a line covers it → `covered`, `by: 'pass'` when its own pass line does,
 *      even where a names line covers it too, else `by: 'names'`;
 *   4. at `off`: its trigger reading `{ cause }` → `listed`, why
 *      `{ kind: 'trigger-failed', cause }`; `{ result }` with reasons →
 *      `listed`, why `{ kind: 'fired', reasons }`, every reason, in its order;
 *      `{ result }` with none → `unlisted`;
 *   5. at `diff` or `trace` → `owed`, with that level.
 * - **Commits** — one `CommitCoverage` per commit, in the order given, with
 *   its `sha` and `subject` as given.
 * - **Counts** — how many commits have each status; all four keys present.
 * - **Lines that cover nothing** — each security line no commit of the range
 *   is covered by (under the relation above, whatever status the commit got),
 *   in commit order and then body order, with the `sha` of the commit whose
 *   body holds it and its `text`.
 * - **Throws** an `Error` naming the commit, before any status is given, when
 *   a commit at `off` with one parent or none has `trigger: null`, whether or
 *   not a line covers it: the entry asks the trigger for every such commit. A
 *   commit with no level, or a merge, may have `trigger: null`.
 *
 * @typedef {import('./types.mjs').CommitFacts} CommitFacts
 * @typedef {import('./types.mjs').CoverageResult} CoverageResult
 * @typedef {import('./types.mjs').CoverageStatus} CoverageStatus
 * @typedef {import('./types.mjs').CommitCoverage} CommitCoverage
 * @typedef {import('./types.mjs').SecurityLine} SecurityLine
 * @typedef {import('./types.mjs').TriggerReading} TriggerReading
 * @typedef {import('./types.mjs').UncoveringLine} UncoveringLine
 */

/**
 * @param {readonly CommitFacts[]} commits The range's commits, oldest first.
 * @returns {CoverageResult}
 */
export default function judgeCoverage(commits) {
	for (const commit of commits) {
		assertTriggerAsked(commit);
	}
	const coverages = commits.map((commit) => ({
		sha: commit.sha,
		subject: commit.subject,
		...judgeStatus(commit, commits),
	}));
	return {
		commits: coverages,
		counts: countStatuses(coverages),
		uncoveringLines: listUncoveringLines(commits),
	};
}

const LEVEL_RANK = Object.freeze({ off: 0, diff: 1, trace: 2 });

/**
 * @param {CommitFacts} commit
 * @returns {void}
 */
function assertTriggerAsked(commit) {
	if (
		commit.dials.kind === 'level' &&
		commit.dials.level === 'off' &&
		commit.parents.length < 2 &&
		commit.trigger === null
	) {
		throw new Error(
			`judgeCoverage: commit ${commit.sha} is at off with no trigger reading`,
		);
	}
}

/**
 * @param {CommitFacts} commit
 * @param {readonly CommitFacts[]} commits
 * @returns {CoverageStatus}
 */
function judgeStatus(commit, commits) {
	if (commit.parents.length >= 2) {
		return { status: 'listed', why: { kind: 'merge' } };
	}
	if (commit.dials.kind !== 'level') {
		return { status: 'listed', why: { kind: commit.dials.kind } };
	}
	const by = findCoveringKind(commit, commits);
	if (by !== null) {
		return { status: 'covered', by };
	}
	if (commit.dials.level === 'off') {
		return statusAtOff(commit);
	}
	return { status: 'owed', level: commit.dials.level };
}

/**
 * @param {CommitFacts} commit An `off` commit with at most one parent, so its
 *   trigger was asked.
 * @returns {CoverageStatus}
 */
function statusAtOff(commit) {
	const reading = /** @type {TriggerReading} */ (commit.trigger);
	if ('cause' in reading) {
		return {
			status: 'listed',
			why: { kind: 'trigger-failed', cause: reading.cause },
		};
	}
	const { reasons } = reading.result;
	if (reasons.length === 0) {
		return { status: 'unlisted' };
	}
	return { status: 'listed', why: { kind: 'fired', reasons } };
}

/**
 * @param {CommitFacts} commit
 * @param {readonly CommitFacts[]} commits
 * @returns {'pass' | 'names' | null} `pass` where the commit's own pass line
 *   covers it, even beside a names line that does too.
 */
function findCoveringKind(commit, commits) {
	const kinds = commits.flatMap((holder) =>
		holder.securityLines
			.filter((line) => isCoveredBy(line, holder, commit, commits))
			.map((line) => line.kind),
	);
	if (kinds.includes('pass')) {
		return 'pass';
	}
	return kinds.length > 0 ? 'names' : null;
}

/**
 * @param {SecurityLine} line
 * @param {CommitFacts} holder The commit whose body holds the line.
 * @param {CommitFacts} commit
 * @param {readonly CommitFacts[]} commits
 * @returns {boolean}
 */
function isCoveredBy(line, holder, commit, commits) {
	if (
		line.lastVerdict === null ||
		line.lastVerdict === 'PAUSE' ||
		line.namesRange
	) {
		return false;
	}
	if (
		commit.dials.kind !== 'level' ||
		LEVEL_RANK[commit.dials.level] > LEVEL_RANK[line.level]
	) {
		return false;
	}
	if (line.kind === 'pass') {
		return holder === commit;
	}
	if (line.kind === 'names') {
		return (
			holder !== commit &&
			line.names.some((name) => isNameOnlyFor(name, commit, commits))
		);
	}
	return false;
}

/**
 * @param {string} name
 * @param {CommitFacts} commit
 * @param {readonly CommitFacts[]} commits
 * @returns {boolean} Whether `commit` is the one commit of the range whose
 *   object name starts with `name`.
 */
function isNameOnlyFor(name, commit, commits) {
	return (
		commit.sha.startsWith(name) &&
		commits.filter((other) => other.sha.startsWith(name)).length === 1
	);
}

/**
 * @param {readonly CommitCoverage[]} coverages
 * @returns {CoverageResult['counts']}
 */
function countStatuses(coverages) {
	return {
		covered: coverages.filter((c) => c.status === 'covered').length,
		unlisted: coverages.filter((c) => c.status === 'unlisted').length,
		listed: coverages.filter((c) => c.status === 'listed').length,
		owed: coverages.filter((c) => c.status === 'owed').length,
	};
}

/**
 * @param {readonly CommitFacts[]} commits
 * @returns {UncoveringLine[]}
 */
function listUncoveringLines(commits) {
	return commits.flatMap((holder) =>
		holder.securityLines
			.filter(
				(line) =>
					!commits.some((commit) => isCoveredBy(line, holder, commit, commits)),
			)
			.map((line) => ({ sha: holder.sha, text: line.text })),
	);
}
