#!/usr/bin/env node
/**
 * The remove command's thin entry (scripts/DOCS.md § Agent worktrees): Read →
 * Inspect → Judge → Remove → Report. Every process touch lives here; git's
 * removal is the only delete; the pure functions live in lib/worktree/, and
 * the status paths are read by the merge check's
 * lib/check-merge/parse-status-paths.mjs. Run from the shared tree as
 * `node scripts/remove-worktree.mjs <branch>`. It catches every error it did
 * not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `remove-worktree: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. Refusals and the report go to stdout; the cause of exit 2 goes to
 *   stderr. Exit status is set (`process.exitCode`), never forced.
 * - **Read** — `parseWorktreeArguments(process.argv.slice(2))`; refused → its
 *   refusal printed as below, exit 3, before git is asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars`, run bare (no
 *   option before `rev-parse`) with the inherited environment (a failure fails
 *   closed, exit 2); its output, split on whitespace, the names; then
 *   `isolateGitEnvironment(process.env, names)`: every later git call runs in
 *   it. Every git call is `git --no-replace-objects -c core.fsmonitor=false
 *   <args…>` by argument list, never a shell, with `git` found by `PATH`, and
 *   its output captured, never inherited.
 * - **Inspect** — `git rev-parse --show-toplevel` (its first line, the top
 *   level every later call runs in; outside a repository it fails, exit 2);
 *   then the remove facts, `<path>` being `<topLevel>/.worktrees/<branch>`:
 *   - `isValidName` — `git check-ref-format --branch <branch>`: exit 0 → its
 *     first line equals `<branch>`; exit 128 → `false` (git's refusal; its
 *     message, which git may translate, is never read).
 *   - `baseRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached).
 *   - `isRegistered`, `worktreeBranchRef`, `isLocked` —
 *     `readRegisteredWorktree(<stdout>, topLevel, branch)` of
 *     `git worktree list --porcelain -z`.
 *   - `folderExists` — the file system's own entry at `<path>`, read without
 *     following a link (`lstat`), is a directory; `false` where there is none.
 *   - `uncleanPaths` — where `isRegistered` and `folderExists` are both
 *     `true`, `parseStatusPaths` of `git --no-optional-locks status
 *     --porcelain=v1 -z --untracked-files=all --ignore-submodules=none
 *     --no-renames` (the `--no-optional-locks` is git's own option, placed
 *     before `status` beside the other two), run with `<path>` as its working
 *     directory; otherwise `[]`, and no `status` call is made.
 *   - `isMerged` — from `git for-each-ref --format=%(refname)%00%(objectname)
 *     refs/heads/`: the base's tip, the object name of the one record whose
 *     ref name equals `baseRef` (none where `baseRef` is `null`), and the
 *     branch's tip, of the one whose ref name equals `refs/heads/<branch>`,
 *     compared as strings — a branch is looked up by its full ref only. Either
 *     missing → `null`; else `git merge-base --is-ancestor <branch's tip>
 *     <base's tip>`: exit 0 → `true`, exit 1 → `false`.
 *
 *   A git call that fails — a non-zero exit it does not name above, or a
 *   signal — fails closed: exit 2, its cause `git <its arguments after
 *   `--no-replace-objects -c core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`, or, where that line is empty,
 *   `exit status <its exit status>` (for a signal, `signal <its name>`; for a
 *   git that could not be started, the error's message).
 * - **Judge** — `judgeRemoveFacts(facts)`; refused → every refusal printed,
 *   exit 3.
 * - **Remove** — `git worktree remove .worktrees/<branch>`, never `--force`;
 *   git refusing it is a failed call as above, exit 2 (the same fail-closed
 *   call the outside-a-repository case pins; no test makes git refuse a
 *   removal the judgement let through).
 * - **Report** — on stdout, `remove-worktree: removed <quoted path>`, the
 *   path quoted for a POSIX shell: wrapped in `'`, each `'` inside it written
 *   `'\''`; then `remove-worktree: branch <branch> left in place`; exit 0.
 * - **A refusal** prints two lines on stdout:
 *   `remove-worktree: refused (<kind>): <failure>` and
 *   `remove-worktree:   fix: <fix>`.
 * - **Exit 2** prints `remove-worktree: could not run: <cause>` on stderr, the
 *   cause cut to its first line; an error it did not expect gives its message
 *   as the cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

throw new Error('remove worktree: not implemented');
