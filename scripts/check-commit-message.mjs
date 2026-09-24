#!/usr/bin/env node
/**
 * The commit-message checker's thin entry (scripts/DOCS.md § Commit-message
 * checker): Gate → Load → Clean → Exempt → List → Select test files → Read
 * both sides → Count → Check → Report. Run by the commit-msg git hook with the
 * message file as its one argument. Every process, git and filesystem touch
 * lives here or in the staged-format checker's hook-index reading; the pure functions live
 * in lib/check-commit-message/. Fails closed: anything that stops it from
 * finishing exits 1 with the cause.
 */

process.stderr.write('check-commit-message: not implemented\n');
process.exit(1);
