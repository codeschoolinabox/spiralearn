#!/usr/bin/env node
/**
 * The prose lint's thin entry (scripts/DOCS.md § Prose lint): Read → Admit →
 * Read the base → Existing → Read the files → Added → Judge → Report. Every
 * process and file-system touch lives here; the pure functions live in
 * lib/lint-prose/. It catches every error it did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `lint-prose: `; its text passes whole through
 *   the escape step (lib/shared/escape-text.mjs), then a line feed is added.
 *   Findings, the total and a refusal go to stdout; the cause of exit 2 to
 *   stderr. Exit status is set (`process.exitCode`), never forced.
 * - **Read** — `parseLintArguments(process.argv.slice(2))`; a refusal prints
 *   `refused: <its text>`, exit 3, before git is asked anything.
 * - **Admit** — first `git rev-parse --local-env-vars`, run bare with the
 *   inherited environment, its output split on whitespace the names for
 *   `isolateGitEnvironment(process.env, names)`
 *   (lib/ci-act/isolate-git-environment.mjs); every later git call runs as
 *   `git --no-replace-objects -c core.fsmonitor=false <args…>` by argument
 *   list in that environment, at `git rev-parse
 *   --show-toplevel`'s first line. Each path, joined to the top level, must be
 *   a regular file (`lstat`), else `refused: not a regular file: <path>`,
 *   exit 3. The base is `git rev-parse --verify --quiet --end-of-options
 *   <base>^{commit}`: exit 1 → `refused: not a commit: <base>`, exit 3; its
 *   output's first line is the base's full object name, which every later
 *   call names.
 * - **Read the base** — `git ls-tree -r -z --full-tree <object>`; of its
 *   entries, each blob of mode 100644 or 100755 whose path ends in `.md`; their
 *   texts from one `git cat-file --batch`, as UTF-8.
 * - **Existing** — the texts of every blob's `extractSentences` sentences, in
 *   one set.
 * - **Read the files** — each path's working-tree file, joined to the top
 *   level, as UTF-8.
 * - **Added and Judge** — per path, in the order given:
 *   `judgeSentences(path, findAddedSentences(text, existing))`, concatenated.
 * - **Report** — `renderReport(findings, paths.length)`, each line printed;
 *   exit 1 where a finding's level is `block`, else 0.
 * - **A failed git call** — any status but the base check's 1, or a signal —
 *   and every other error it did not expect print `could not run: <cause>` on
 *   stderr, exit 2: for a git call, `git <its arguments after the two
 *   options, joined by spaces> failed: <the first line of its stderr>`, or
 *   where that line is empty `signal <its name>`, the spawn error's message or
 *   `exit status <n>`; for any other error, the first line of its message.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

process.stderr.write('lint-prose: not implemented\n');
process.exit(2);
