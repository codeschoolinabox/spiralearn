#!/usr/bin/env node
/**
 * The CI dry run's thin entry (scripts/DOCS.md § CI dry run): Preflight →
 * Stage (push mode) → Run → Clean up. `--tree` selects tree mode; push mode is
 * the default. Every process, git, Docker and filesystem touch lives here or
 * in stage-head-clone; the pure functions live in lib/ci-act/.
 */

process.stderr.write('ci-act: not implemented\n');
process.exit(2);
