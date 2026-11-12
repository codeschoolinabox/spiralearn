/**
 * The push coverage check's Judge phase (scripts/DOCS.md § Push coverage
 * check): the range's commit facts into each commit's status and why, and the
 * counts. Pure.
 *
 * - **Status**, for each commit, the first that applies:
 *   1. two or more parents → `listed`, why `merge`;
 *   2. dials of any kind other than `level` — `no-settings-line`, `several` or
 *      `no-level` → `listed`, why the same kind;
 *   3. at `off`: its trigger reading `{ cause }` → `listed`, why
 *      `{ kind: 'trigger-failed', cause }`; `{ result }` with reasons →
 *      `listed`, why `{ kind: 'fired', reasons }`, every reason, in its order;
 *      `{ result }` with none → `unlisted`;
 *   4. at `diff` or `trace` → `owed`, with that level, whatever is recorded
 *      elsewhere.
 * - **Commits** — one `CommitCoverage` per commit, in the order given, with
 *   its `sha` and `subject` as given.
 * - **Counts** — how many commits have each status; all three keys,
 *   `unlisted`, `listed` and `owed`, present.
 * - **Throws** an `Error` naming the commit, before any status is given, when
 *   a commit at `off` with one parent or none has `trigger: null`: the entry
 *   asks the trigger for every such commit. A commit with no level, or a
 *   merge, may have `trigger: null`.
 *
 * @typedef {import('./types.mjs').CommitFacts} CommitFacts
 * @typedef {import('./types.mjs').CoverageResult} CoverageResult
 * @typedef {import('./types.mjs').CoverageStatus} CoverageStatus
 * @typedef {import('./types.mjs').CommitCoverage} CommitCoverage
 * @typedef {import('./types.mjs').TriggerReading} TriggerReading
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
		...judgeStatus(commit),
	}));
	return {
		commits: coverages,
		counts: countStatuses(coverages),
	};
}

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
 * @returns {CoverageStatus}
 */
function judgeStatus(commit) {
	if (commit.parents.length >= 2) {
		return { status: 'listed', why: { kind: 'merge' } };
	}
	if (commit.dials.kind !== 'level') {
		return { status: 'listed', why: { kind: commit.dials.kind } };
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
 * @param {readonly CommitCoverage[]} coverages
 * @returns {CoverageResult['counts']}
 */
function countStatuses(coverages) {
	return {
		unlisted: coverages.filter((c) => c.status === 'unlisted').length,
		listed: coverages.filter((c) => c.status === 'listed').length,
		owed: coverages.filter((c) => c.status === 'owed').length,
	};
}
