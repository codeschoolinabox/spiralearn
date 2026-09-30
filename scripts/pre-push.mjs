#!/usr/bin/env node
/**
 * The pre-push hook's thin entry (scripts/DOCS.md § Pre-push hook): Read →
 * Inspect → Judge → Admit → Dry run → Fallback → Clean up, with the interrupt,
 * time-limit and run-lock state held here (DEV.md § 8's low-level exception: a
 * signal handler can reach the run only through shared mutable state). Every
 * process, git and filesystem touch lives here; the pure functions live in
 * lib/pre-push/. `.husky/pre-push` runs it with git's two arguments and the
 * push lines on stdin. It catches every error it did not expect and exits 2.
 */

process.stderr.write('pre-push: not implemented\n');
process.exit(2);
