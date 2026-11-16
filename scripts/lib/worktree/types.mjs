/**
 * Single typedef home for the agent worktrees' bounded context (see
 * scripts/DOCS.md § Agent worktrees and scripts/README.md § Agent worktrees).
 *
 * @typedef {object} WorktreeInvocation What a command was asked.
 * @property {string} branch The agent worktree's branch name, as given.
 *
 * @typedef {{ ok: true, invocation: WorktreeInvocation } | { ok: false,
 *   refusal: WorktreeRefusal }} WorktreeInvocationResult The arguments read:
 *   what the command was asked, or the invocation or bad-name refusal with its fix.
 *
 * @typedef {object} MakeFacts What the make command read from the shared tree,
 *   as plain data for the judgement.
 * @property {string} branch The branch name, as given.
 * @property {boolean} isValidName Whether `git check-ref-format --branch`
 *   prints the name back unchanged.
 * @property {string} topLevel The shared tree's top level, absolute.
 * @property {string | null} baseRef The shared tree's HEAD branch as its full
 *   ref; `null` when HEAD is detached.
 * @property {string | null} baseSha The base's tip; `null` when detached.
 * @property {string | null} ignoreSource The file whose rule ignores
 *   `.worktrees/<branch>`, as `git check-ignore -v` names it; `null` when none.
 * @property {boolean} branchExists Whether `refs/heads/<branch>` exists.
 * @property {boolean} pathExists Whether `.worktrees/<branch>` exists.
 * @property {readonly string[] | null} baseModuleEntries The names directly
 *   under the shared tree's `node_modules/`; `null` when it has none.
 * @property {boolean} hasExclude Whether the shared tree's
 *   `.claude/settings.local.json` lists the `.worktrees/` exclude.
 * @property {string | null} hooksPath The shared tree's `core.hooksPath`, as
 *   git prints it; `null` when unset.
 * @property {readonly string[] | null} baseHookEntries The names of the regular
 *   files directly in the folder a relative `hooksPath` names in the shared
 *   tree; `null` when there is no such folder or the path is not relative.
 *
 * @typedef {{ kind: 'none' } | { kind: 'uncopied', notice: string } | { kind:
 *   'copy', folder: string, entries: readonly string[] }} HookCopy The hook
 *   plan: no copy owed, a copy owed but not made (with the notice to print), or
 *   the folder to copy and its files.
 *
 * @typedef {object} RemoveFacts What the remove command read, as plain data
 *   for the judgement.
 * @property {string} branch The branch name, as given.
 * @property {boolean} isValidName Whether `git check-ref-format --branch`
 *   prints the name back unchanged.
 * @property {string} topLevel The shared tree's top level, absolute.
 * @property {string | null} baseRef The shared tree's HEAD branch as its full
 *   ref; `null` when HEAD is detached.
 * @property {boolean} isRegistered Whether a worktree is registered at
 *   `.worktrees/<branch>`.
 * @property {string | null} worktreeBranchRef The branch that worktree has
 *   checked out, as its full ref; `null` when none is registered or it is
 *   detached.
 * @property {string | null} lockReason The reason git has that worktree
 *   locked with — the text after `locked ` in the listing, `''` for a bare
 *   `locked`; `null` when it is not locked or none is registered.
 * @property {boolean} folderExists Whether `.worktrees/<branch>` is a folder,
 *   read from the file system.
 * @property {readonly string[]} uncleanPaths Each path that worktree holds
 *   modified, staged or untracked, by `git status` run in it; empty where none
 *   is registered or its folder is gone.
 * @property {boolean | null} isMerged Whether the branch's tip is the base's
 *   tip or one of its ancestors; `null` when either is missing.
 *
 * @typedef {Pick<RemoveFacts, 'isRegistered' | 'worktreeBranchRef' |
 *   'lockReason'>} RegisteredWorktree What git's listing says of the worktree
 *   registered at `.worktrees/<branch>`.
 *
 * @typedef {'invocation' | 'bad-name' | 'nested' | 'detached' | 'not-ignored'
 *   | 'branch-exists' | 'path-exists' | 'no-install' | 'not-a-worktree' |
 *   'locked' | 'unclean' | 'not-merged'} WorktreeRefusalKind Why a command refuses.
 *
 * @typedef {object} WorktreeRefusal One thing a command refuses.
 * @property {WorktreeRefusalKind} kind
 * @property {string} failure What is wrong.
 * @property {string} fix What the agent can do.
 *
 * @typedef {object} ModuleLinks The link plan: the folder of links to make.
 * @property {readonly string[]} link Entries to link one by one.
 * @property {readonly string[]} copy Entries to copy as links (`.bin`).
 * @property {readonly string[]} skip Entries left out (per-worktree caches).
 *
 * @typedef {{ kind: 'refused', refusals: WorktreeRefusal[] } | { kind:
 *   'ready', notices: string[] }} WorktreeJudgement What the facts come to:
 *   every refusal that applies, or ready, with any notice to print.
 *
 * @typedef {0 | 2 | 3} WorktreeExitCode 0 made or removed, 2 could not run or
 *   stopped part-way, 3 refused.
 */

export {};
