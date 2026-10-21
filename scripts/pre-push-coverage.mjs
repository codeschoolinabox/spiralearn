#!/usr/bin/env node
/**
 * The push coverage check's thin entry (scripts/DOCS.md § Push coverage
 * check): Arguments → Inspect → Read commits → Trigger → Judge → Report. Every git
 * touch lives here; the pure functions live in lib/pre-push/, and a message
 * and a commit change are read by the commit-message checker's and the
 * security trigger's own functions, one way. Run as
 * `node scripts/pre-push-coverage.mjs`, before a push.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** ends with a line feed; the report's lines come
 *   from `renderCoverageReport`, which escapes them; the cause of exit 1 goes
 *   to stderr as `push coverage: could not finish: <cause>`, the cause cut to
 *   its first line and passed through the escape step
 *   (lib/shared/escape-text.mjs). Exit status is set (`process.exitCode`),
 *   never forced.
 * - **Arguments** — any argument (`process.argv.length > 2`) → exit 1, the
 *   cause `the check takes no argument`; git is not asked anything.
 * - **The git environment** — `git rev-parse --local-env-vars` (the inherited
 *   environment; its output split on whitespace), then
 *   `isolateGitEnvironment(process.env, names)`: every later git call and the
 *   trigger's reads run in it. Every git call is `git --no-replace-objects -c
 *   core.fsmonitor=false <args…>` by argument list, never a shell, at the top
 *   level `git rev-parse --show-toplevel` prints (outside a repository it
 *   fails, exit 1).
 * - **Inspect** — the branch, `git symbolic-ref -q HEAD` (git's status 1,
 *   detached → the check's exit 1, the cause `HEAD is detached: no branch to
 *   push`); its **short name** is that ref less its leading `refs/heads/`; its upstream, the first
 *   line of `git for-each-ref --format=%(upstream) <branch ref>`, the base ref
 *   when not empty; when empty, `git config --get branch.<short
 *   name>.merge` (git's status 1, none set → `refs/remotes/origin/main`; a
 *   value → the check's exit 1, never a fall back, the cause `the upstream
 *   branch.<short name>.merge = <the value's first line> maps to no ref`); the base's commit, `git
 *   rev-parse --verify --quiet --end-of-options <base ref>^{commit}` (any
 *   failure → exit 1, naming the ref: a configured upstream naming no commit
 *   ends the check, never falls back); HEAD's commit, `git rev-parse --verify
 *   --end-of-options HEAD^{commit}`; the range, `git rev-list --topo-order
 *   --reverse <base commit>..<HEAD commit>` (object names, never ref names),
 *   oldest first, parents before their children.
 * - **Read commits** — for each SHA, `git cat-file commit <sha>` (never `git
 *   log` or `git show`, which can start a signature check), then
 *   `parseCommitObject`; `cleanMessage(rawMessage)` (the commit-message
 *   checker's); `readCommitDials(body)` and `readSecurityLines(body)`; the
 *   subject is `subjectLines[0]`, or the empty string when there is none. A
 *   commit that cannot be read or parsed fails closed, exit 1.
 * - **Trigger** — for each commit with one parent or none whose dials are
 *   `{ kind: 'level', level: 'off' }`: `judgeTrigger(readChange({ kind:
 *   'commit', sha }, { cwd: <top level>, env: <the isolated environment> }))`
 *   → `{ result }`; a throw → `{ cause: <its message's first line> }`. Every
 *   other commit's trigger is `null`.
 * - **Judge** — `judgeCoverage(commits)` over the commit facts, in the range's
 *   order.
 * - **Report** — `renderCoverageReport(result, { baseRef, baseSha, headSha })`
 *   on stdout; exit 3 when `counts.listed + counts.owed` is above zero, else
 *   0 — from the counts, never from the printed text.
 * - **A git call that fails** — a non-zero exit it does not name above, or a
 *   signal — exit 1, its cause `git <its arguments after the two options,
 *   joined by spaces> failed: <the first line of its stderr>`.
 * - **Any error it did not expect** — exit 1, its message as the cause.
 *
 * @remarks No property tests: I/O glue.
 */

process.stderr.write('pre-push-coverage: not implemented\n');
process.exitCode = 1;
