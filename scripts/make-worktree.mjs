#!/usr/bin/env node
/**
 * The make command's thin entry (scripts/DOCS.md § Agent worktrees): Read →
 * Inspect → Judge → Make → Report. Every process and file-system touch lives
 * here; the pure functions live in lib/worktree/. Run from the shared tree as
 * `node scripts/make-worktree.mjs <branch>`. It catches every error it did not
 * expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `make-worktree: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. Refusals and the report, its notices included, go to stdout; the
 *   cause of exit 2 goes to stderr. Exit status is set (`process.exitCode`),
 *   never forced.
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
 *   then the make facts, `<path>` being `<topLevel>/.worktrees/<branch>`:
 *   - `isValidName` — `git check-ref-format --branch <branch>`: exit 0 → its
 *     first line equals `<branch>`; exit 128 → `false` (git's refusal; its
 *     message, which git may translate, is never read).
 *   - `baseRef` — `git symbolic-ref -q HEAD`: exit 0 → its first line; exit 1
 *     → `null` (detached).
 *   - `baseSha` — where `baseRef` is not `null`, the first line of
 *     `git rev-parse --verify --end-of-options HEAD^{commit}` (a base with no
 *     commit yet fails it, exit 2); where `baseRef` is `null`, `null`, and no
 *     call is made.
 *   - `ignoreSource` — `git check-ignore -v -z --stdin`, given
 *     `.worktrees/<branch>` and a NUL on its standard input, its output split
 *     at NUL into the rule's source file, its line, its pattern and the path:
 *     exit 0 → the source file, exactly as git names it, or `null` where the
 *     pattern starts with `!` (a negated rule, which ignores nothing); exit 1
 *     → `null` (no rule matches).
 *   - `branchExists` — whether a line of
 *     `git for-each-ref --format=%(refname) refs/heads/` equals
 *     `refs/heads/<branch>`: a branch is looked up by its full ref only.
 *   - `pathExists` — whether the file system has an entry of any kind at
 *     `<path>`, read without following a link (`lstat`), so a dangling link is
 *     one; `false` where there is none (`ENOENT`); any other error is one it
 *     did not expect.
 *   - `baseModuleEntries` — the names `readdir` gives for
 *     `<topLevel>/node_modules`, in the order it gives them; `null` where there
 *     is none (`ENOENT`); any other error is one it did not expect.
 *   - `hasExclude` — `true` only where `<topLevel>/.claude/settings.local.json`
 *     reads as UTF-8 and parses as JSON into an object whose `claudeMdExcludes`
 *     is an array with an item that is exactly the string
 *     `'**' + '/.worktrees/**'` (the README's governance exclude, written as
 *     two parts so that this comment stays open), compared case for case;
 *     everything else — no file, a folder there, any error reading it,
 *     malformed JSON, `null` or another value that is not an object,
 *     `claudeMdExcludes` missing or not an array — gives `false`, never a
 *     failure.
 *
 *   A git call that fails — a non-zero exit it does not name above, or a
 *   signal — fails closed: exit 2, its cause `git <its arguments after
 *   `--no-replace-objects -c core.fsmonitor=false`, joined by spaces> failed:
 *   <the first line of its stderr>`, or, where that line is empty,
 *   `exit status <its exit status>` (for a signal, `signal <its name>`; for a
 *   git that could not be started, the error's message).
 * - **Judge** — `judgeMakeFacts(facts)`; refused → every refusal printed,
 *   exit 3.
 * - **Make** — `git worktree add --quiet --no-track -b <branch>
 *   .worktrees/<branch> <baseSha>`: git makes `.worktrees/` where it is
 *   absent, checks the new branch out at `<path>` from the tip read at
 *   Inspect, with no upstream, and runs the `post-checkout` hook git's
 *   configuration names in it, as git does (scripts/README.md § Agent
 *   worktrees › Stated limits).
 *   git failing — the hook's non-zero exit included — is a failed call as
 *   above, exit 2, the worktree left as git left it. Then
 *   `planModuleLinks(baseModuleEntries)` (its `TypeError` is an error it did
 *   not expect: a directory listing never yields one) and the folder of
 *   links, `<path>/node_modules`, made as a folder:
 *   - each `link` entry — a symbolic link `<path>/node_modules/<entry>` whose
 *     target is the shared entry's absolute path,
 *     `<topLevel>/node_modules/<entry>`;
 *   - each `copy` entry (`.bin`) — a folder `<path>/node_modules/<entry>`
 *     holding, for each name `readdir` gives for
 *     `<topLevel>/node_modules/<entry>`, in its order, a symbolic link of that
 *     name: where the shared one is a link, with its own target, read by
 *     `readlink` and written verbatim; otherwise with its absolute path as
 *     the target;
 *   - each `skip` entry — nothing.
 *
 *   An error here is one it did not expect: exit 2, the worktree left
 *   half-made, nothing deleted (scripts/README.md § Agent worktrees › Exit).
 * - **Report** — on stdout, `make-worktree: made <quoted path>`, the path
 *   quoted for a POSIX shell: wrapped in `'`, each `'` inside it written
 *   `'\''`; then `make-worktree: branch <branch>, from <baseRef> at
 *   <baseSha>`; then each notice, `make-worktree: <notice>`; exit 0.
 * - **A refusal** prints two lines on stdout:
 *   `make-worktree: refused (<kind>): <failure>` and
 *   `make-worktree:   fix: <fix>`.
 * - **Exit 2** prints `make-worktree: could not run: <cause>` on stderr, the
 *   cause cut to its first line; an error it did not expect gives its message
 *   as the cause.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

throw new Error('make worktree: not implemented');
