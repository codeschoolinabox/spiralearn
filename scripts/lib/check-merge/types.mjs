/**
 * Single typedef home for the merge check's bounded context (see
 * scripts/DOCS.md § Merge check and scripts/README.md § Merge check). The
 * merge steps and their outcomes are the pre-push hook's fallback steps and
 * outcomes, from `lib/pre-push/types.mjs`.
 *
 * @typedef {object} MergeInvocation What the check was asked.
 * @property {string} base The base's name, as given: a local branch's name.
 *
 * @typedef {{ ok: true, invocation: MergeInvocation } | { ok: false, refusal:
 *   MergeRefusal }} MergeInvocationResult The arguments read: what the check
 *   was asked, or the invocation refusal with its fix.
 *
 * @typedef {object} MergeFacts What the entry read from the worktree it runs
 *   in, as plain data for the judgement.
 * @property {string} base The base's name, as given.
 * @property {string | null} branchRef HEAD's branch as its full ref,
 *   `refs/heads/<name>`; `null` when HEAD is detached.
 * @property {string} headSha HEAD's commit, a full object name.
 * @property {string | null} baseSha The base's tip, a full object name; `null`
 *   when no local branch has the base's name.
 * @property {boolean | null} isInside Whether the base is inside the merging
 *   branch; `null` when the base has no tip.
 * @property {boolean | null} isMerged Whether HEAD's commit is the base's tip
 *   or one of its ancestors; `null` when the base has no tip.
 * @property {readonly string[]} uncleanPaths Each path the worktree holds
 *   modified, staged or untracked, as git names it.
 * @property {readonly Flag[]} flags The flags in the files the branch
 *   changes; `[]` where none are read.
 *
 * @typedef {import('../check-provenance/types.mjs').Flag} Flag
 *
 * @typedef {'invocation' | 'detached' | 'head-is-base' | 'base-not-branch' |
 *   'not-inside' | 'merged' | 'unclean' | 'provenance' | 'moved'} MergeRefusalKind Why the
 *   check refuses: as the arguments are read (`invocation`), before the merge
 *   steps, or at the re-inspection.
 *
 * @typedef {object} MergeRefusal One thing the check refuses.
 * @property {MergeRefusalKind} kind
 * @property {string} failure What is wrong.
 * @property {string} fix What the merging agent can do.
 *
 * @typedef {{ kind: 'refused', refusals: MergeRefusal[] } | { kind: 'ready',
 *   tips: ExpectedTips }} MergeJudgement What the facts come to: every refusal
 *   that applies, or ready for the merge steps (before them) or for the merge
 *   (at the re-inspection), with the tips judged.
 *
 * @typedef {object} ExpectedTips The merging branch, HEAD's commit and the
 *   base's tip as read before the merge steps, which the re-inspection's facts
 *   must still show.
 * @property {string} branchRef
 * @property {string} headSha
 * @property {string} baseSha
 *
 * @typedef {0 | 1 | 2 | 3} ExitCode The check's exit: `0` ready; `1` a merge
 *   step failed; `2` the check could not run (it fails closed); `3` refused.
 */

export {};
