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
 */

/**
 * @param {readonly CommitFacts[]} _commits The range's commits, oldest first.
 * @returns {CoverageResult}
 */
export default function judgeCoverage(_commits) {
	throw new Error('judgeCoverage: not implemented');
}
