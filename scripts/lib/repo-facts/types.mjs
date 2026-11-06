/**
 * Single typedef home for the measured-facts oracle's bounded context (see
 * scripts/DOCS.md § Measured-facts oracle). `Measurement` lives here, not in
 * the checker's context: one typedef home per bounded context.
 *
 * @typedef {object} Measurement
 * @property {string} label What the number is, in the oracle's own words.
 * @property {string} command The producing command, verbatim.
 * @property {string} value Measured output, already condensed to one line or
 *   a short block.
 * @property {string} timestamp ISO 8601 time the command ran.
 *
 * @typedef {object} TscResult
 * @property {number} count Every diagnostic counts — a location-less global
 *   diagnostic still increments (a false zero is the worst failure).
 * @property {string[]} locations `file(line,col)` prefixes for the
 *   diagnostics that carry one.
 *
 * @typedef {object} CacheRecord
 * @property {string} value The condensed measurement value as cached.
 * @property {string} measuredAt ISO 8601 time the cached value was measured.
 *
 * @typedef {Record<string, CacheRecord>} CacheFile The cache file parsed
 *   whole: one CacheRecord per successful slow measurement, keyed by that
 *   measurement's cache key. A write merges its record over the keys already
 *   present — persisting one measurement preserves the records under the
 *   others.
 *
 * @typedef {object} WorktreeFactsInput The raw outputs the worktree lines are
 *   condensed from.
 * @property {string} topLevel This checkout's top level, absolute.
 * @property {string} worktreeList The stdout of `git worktree list
 *   --porcelain -z`: each attribute ends in a NUL, and an empty one ends a
 *   record.
 * @property {number} worktreeListStatus Its exit status.
 * @property {string} mergedBranches The stdout of `git branch --merged HEAD
 *   --format=%(refname)`.
 * @property {number} mergedStatus Its exit status.
 * @property {string | null} headRef HEAD's branch as its full ref; `null` when
 *   detached.
 *
 * @typedef {object} WorktreeLines The two worktree lines' values.
 * @property {string[] | { failure: string }} worktrees Each agent worktree
 *   with its branch; a failure value when git exited other than 0.
 * @property {string[] | 'detached' | { failure: string }} mergedBranches Each
 *   merged branch no worktree holds; `detached` when HEAD is on no branch; a
 *   failure value when either git call exited other than 0.
 *
 * @typedef {object} GitRun One git call as the entry ran it.
 * @property {number | null} status Its exit status; `null` when it did not
 *   exit — a spawn error or a signal.
 * @property {string} stdout
 * @property {string} stderr
 *
 * @typedef {object} WorktreeRuns The four git calls the worktree lines rest on.
 * @property {GitRun} topLevel `git rev-parse --show-toplevel`.
 * @property {GitRun} head `git symbolic-ref -q HEAD`.
 * @property {GitRun} list `git worktree list --porcelain -z`.
 * @property {GitRun} merged `git branch --merged HEAD --format=%(refname)`.
 *
 * @typedef {object} WorktreeValues The two worktree lines as printed.
 * @property {string} worktrees
 * @property {string} mergedBranches
 */

export {};
