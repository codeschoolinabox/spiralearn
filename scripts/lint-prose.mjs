#!/usr/bin/env node
/**
 * The prose lint's thin entry (scripts/DOCS.md § Prose lint): Read → Admit →
 * Read the base → Existing → Read the files → Added → Judge → Report. Every process and
 * file-system touch lives here; the pure functions live in lib/lint-prose/. It
 * catches every error it did not expect and exits 2.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

process.stderr.write('lint-prose: not implemented\n');
process.exit(2);
