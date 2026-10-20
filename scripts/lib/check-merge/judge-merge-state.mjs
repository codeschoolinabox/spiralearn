/**
 * The Judge and Judge again phases (scripts/DOCS.md § Merge check): the merge
 * facts into every refusal that applies, or ready. Pure: it reads its
 * arguments and changes nothing.
 *
 * **Before the steps** (no `expected`), each refusal that applies, in this
 * order; none applies → `{ kind: 'ready', tips }` with the facts' `branchRef`,
 * `headSha` and `baseSha`:
 *
 * 1. `detached` — `branchRef` is `null`.
 * 2. `head-is-base` — `branchRef` is exactly `refs/heads/<base>`. It is
 *    returned ALONE: no other refusal is listed beside it.
 * 3. `base-not-branch` — `baseSha` is `null`.
 * 4. `not-inside` — `isInside` is `false` and `isMerged` is `false`: each side
 *    has commits the other lacks.
 * 5. `merged` — `isMerged` is `true` (HEAD's commit is the base's tip or one of
 *    its ancestors) — whatever `isInside` says, so a HEAD on the base's tip is
 *    `merged`, never `not-inside`.
 * 6. `unclean` — `uncleanPaths` is not empty.
 *
 * **At the re-inspection** (`expected` given): only these, in this order;
 * none applies → ready with `expected` as its tips. A tip that stayed put keeps
 * every earlier judgement, so nothing else can newly apply:
 *
 * 1. `moved` — any of `branchRef`, `headSha`, `baseSha` differs from
 *    `expected`'s (a `null` differs from any name). One refusal, naming each
 *    that moved.
 * 2. `unclean` — as above.
 *
 * Each refusal's `failure` and `fix`, exactly (`<…>` filled as named; the
 * caller escapes every line it prints):
 *
 * | kind              | failure                                                                    | fix                                                                                                                                                  |
 * | ----------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
 * | `detached`        | `HEAD is on no branch`                                                     | `run the check from the merging branch's own worktree, with HEAD on that branch`                                                                     |
 * | `head-is-base`    | `HEAD is on the base, <base>, itself`                                      | `run the check from the merging branch's own worktree, naming the branch it merges into`                                                             |
 * | `base-not-branch` | `no local branch is named <base>`                                          | ``name a local branch exactly as `git branch --list` prints it, less its marker: no `~`, `^`, `:`, `@{`, glob, tag or remote-tracking name``                          |
 * | `not-inside`      | `the base, <base>, has commits the branch lacks`                           | `bring the base into the branch with a merge of the base, through the hooks — a merge too, under the same policy — then run the check again`        |
 * | `merged`          | `the branch adds nothing to the base, <base>: HEAD is on its tip or behind` | `nothing to merge; commit the branch's work first if it has any`                                                                                     |
 * | `unclean`         | `uncommitted: <each path, joined by ", ">`                                 | `commit each path through the hooks, or ask the human about any path to discard, then run the check again`                                             |
 * | `moved`           | `moved during the merge steps: <each that moved, of branch, HEAD, base, in that order, joined by ", ">` | `run the check again: the merge must take the tips it judged`                                                                          |
 *
 * The `merged` fix never tells an agent to delete a branch or a worktree.
 *
 * @typedef {import('./types.mjs').MergeFacts} MergeFacts
 * @typedef {import('./types.mjs').ExpectedTips} ExpectedTips
 * @typedef {import('./types.mjs').MergeJudgement} MergeJudgement
 */

/**
 * @param {MergeFacts} _facts
 * @param {ExpectedTips} [_expected]
 * @returns {MergeJudgement}
 */
export default function judgeMergeState(_facts, _expected) {
	throw new Error('judgeMergeState: not implemented');
}
