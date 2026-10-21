#!/usr/bin/env node
/**
 * The merge check's thin entry (scripts/DOCS.md § Merge check): Read → Inspect
 * → Judge → Run steps → Judge steps → Re-inspect → Judge again → Report.
 * Every process and git touch lives here; the pure functions live in
 * lib/check-merge/, and the step outcomes' judgement is the pre-push hook's
 * (lib/pre-push/judge-fallback.mjs). Run from the merging branch's own
 * worktree as `node scripts/check-merge.mjs <base>`. It catches every error it
 * did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `check-merge: `; its text passes whole through
 *   the escape step (lib/shared/escape-text.mjs), then a line feed is added.
 *   Everything goes to stdout — the banner, refusals, step summaries and the
 *   verdict — but the cause of exit 2, which goes to stderr. Every exit 1 or 3
 *   ends stdout with the line `check-merge: not ready`. Exit status is set (`process.exitCode`), never
 *   forced. The merge steps' own output streams through unchanged (inherited
 *   stdio).
 * - **Read** — `parseMergeArguments(process.argv.slice(2))`; refused → its
 *   refusal printed as below, exit 3, before git is asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars`, run bare (no
 *   option before `rev-parse`) with the inherited environment (a failure fails
 *   closed, exit 2); its output, split on whitespace, the names; then
 *   `isolateGitEnvironment(process.env, names)`: every later git call and every
 *   merge step runs in it. Every git call is `git --no-replace-objects -c
 *   core.fsmonitor=false <args…>` by argument list, never a shell.
 * - **Inspect** — `git rev-parse --show-toplevel` (its first line, the top
 *   level every later call and step runs in; outside a repository it fails,
 *   exit 2); then the merge facts:
 *   - `branchRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached); anything else fails.
 *   - `headSha` — `git rev-parse --verify --end-of-options HEAD^{commit}`, its
 *     first line (no commit yet fails).
 *   - `baseSha` — from `git for-each-ref --format=%(refname)%00%(objectname)
 *     refs/heads/`: the object name of the one record whose ref name equals
 *     `refs/heads/<base>` exactly, compared as strings; `null` when none does.
 *     Never `rev-parse` or `show-ref` on the name: revision syntax, a glob or a
 *     prefix never resolves, and a missing branch is no git failure.
 *   - `isInside` / `isMerged` — `null` when `baseSha` is; else
 *     `git merge-base --is-ancestor <baseSha> <headSha>` and
 *     `… <headSha> <baseSha>`: exit 0 → `true`, exit 1 → `false`, anything
 *     else fails.
 *   - `uncleanPaths` — `parseStatusPaths` of `git --no-optional-locks status
 *     --porcelain=v1 -z --untracked-files=all --ignore-submodules=none
 *     --no-renames` (the `--no-optional-locks` is git's own option, placed
 *     before `status` beside the other two).
 *
 *   A git call that fails — a non-zero exit it does not name above, or a
 *   signal — fails closed: exit 2, its cause `git <its arguments after
 *   `--no-replace-objects -c core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`.
 * - **Judge** — `judgeMergeState(facts)`; refused → every refusal printed,
 *   exit 3.
 * - **Run steps** — the banner (stdout), `check-merge: <branchRef> at
 *   <headSha> into refs/heads/<base> at <baseSha>`; then each of `MERGE_STEPS`
 *   in order, `spawnSync(command[0], command.slice(1))` with inherited stdio,
 *   the top level as its working directory and the isolated environment plus
 *   `CI=true`, stopping after the first blocking step that does not pass; each
 *   step not run gets a `null` outcome; a step's outcome is its `{ status,
 *   signal }` (a spawn error, such as a missing `npm`, gives status `null`).
 * - **Judge steps** — `judgeFallback(outcomes)`: each summary line printed
 *   (stdout) as `check-merge: step <line>`; exit code 1 → exit 1.
 * - **Re-inspect and judge again** — the merge facts read again, as in
 *   Inspect, at the same top level and in the same environment (neither read
 *   again); `judgeMergeState(facts, tips)` with the tips the first judgement
 *   gave; refused → every refusal printed, exit 3.
 * - **Report** — on stdout, `check-merge: ready — <branchRef> at <headSha>,
 *   base refs/heads/<base> at <baseSha>`, then `check-merge: merge with: git
 *   merge --no-ff <quoted branchRef>`, the full ref quoted for a POSIX shell:
 *   wrapped in `'`, each `'` inside it written `'\''`; exit 0.
 * - **A refusal** prints two lines on stdout: `check-merge: refused
 *   (<kind>): <failure>` and `check-merge:   fix: <fix>`.
 * - **Exit 2** prints `check-merge: could not run: <cause>` on stderr, the cause
 *   cut to its first line; an error it did not expect gives its message as the
 *   cause.
 *
 * @remarks No property tests: I/O glue.
 */

process.stderr.write('check-merge: not implemented\n');
process.exitCode = 2;
