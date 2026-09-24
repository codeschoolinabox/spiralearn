#!/usr/bin/env node
/**
 * The staged-format checker's thin entry (scripts/DOCS.md § Staged-format
 * checker): Gate → List → Select → Screen → Read → Judge → Report. Run by the
 * pre-commit and pre-merge-commit git hooks, or standalone against the
 * repository's own index. Every process, git and prettier touch lives here or
 * in the hook-index reading; the pure functions live in
 * lib/check-staged-format/. Fails closed: anything that stops it from
 * finishing exits 1 with the cause.
 */

process.stderr.write('check-staged-format: not implemented\n');
process.exit(1);
