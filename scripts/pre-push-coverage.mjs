#!/usr/bin/env node
/**
 * The push coverage check's thin entry (scripts/DOCS.md § Push coverage
 * check): Arguments → Inspect → Read commits → Trigger → Judge → Report. Every git
 * touch lives here; the pure functions live in lib/pre-push/, and a message
 * and a commit change are read by the commit-message checker's and the
 * security trigger's own functions, one way. Run as
 * `node scripts/pre-push-coverage.mjs`, before a push.
 */

process.stderr.write('pre-push-coverage: not implemented\n');
process.exitCode = 1;
