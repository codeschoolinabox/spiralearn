#!/usr/bin/env node
/**
 * The provenance check's thin entry (scripts/DOCS.md § Provenance check): List
 * → Select → Read → Find → Report. Every process and file-system touch lives
 * here; the pure functions live in lib/check-provenance/. Run from a worktree's
 * top level as `node scripts/check-provenance.mjs`, with no argument. It
 * catches every error it did not expect and exits 2.
 *
 * The wiring, exactly:
 *
 * - **Every printed line** opens `check-provenance: `; its text passes whole
 *   through the escape step (lib/shared/escape-text.mjs), then a line feed is
 *   added. The listing goes to stdout; the cause of exit 2 to stderr. Exit
 *   status is set (`process.exitCode`), never forced.
 * - **Arguments** — any argument → `check-provenance: refused: expected no
 *   arguments`, exit 3, before git is asked anything.
 * - **List** — `git --no-replace-objects -c core.fsmonitor=false ls-files -z`
 *   in the isolated git environment (lib/ci-act/isolate-git-environment.mjs, as
 *   the merge check builds it), at `git rev-parse --show-toplevel`'s first
 *   line; its output split at NUL, the empty fields dropped. A failed git call
 *   is exit 2, its cause `git <its arguments after the fixed three> failed:
 *   <the first line of its stderr>`.
 * - **Select** — `isInScope` (lib/check-provenance/is-in-scope.mjs), in the
 *   listing's order.
 * - **Read** — each selected path from the working tree as UTF-8; a path with
 *   no regular file there (`ENOENT`, a folder, a link) is skipped; any other
 *   error is one it did not expect.
 * - **Find** — `findFlags(path, text)` (lib/check-provenance/find-flags.mjs)
 *   per file, concatenated in that order.
 * - **Report** — `renderListing(flags)` (lib/check-provenance/render-listing.mjs),
 *   each line printed; exit 0 whatever the count: the listing blocks nothing.
 * - **Exit 2** prints `check-provenance: could not run: <cause>` on stderr, the
 *   cause cut to its first line.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

process.stderr.write('check-provenance: not implemented\n');
process.exitCode = 2;
