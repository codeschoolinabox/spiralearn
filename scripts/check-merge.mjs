#!/usr/bin/env node
/**
 * The merge check's thin entry (scripts/DOCS.md § Merge check): Read → Inspect
 * → Judge → Run steps → Judge steps → Re-inspect → Judge again → Report.
 * Every process and git touch lives here; the pure functions live in
 * lib/check-merge/, and the step outcomes' judgement is the pre-push hook's
 * (lib/pre-push/judge-fallback.mjs). Run from the merging branch's own
 * worktree as `node scripts/check-merge.mjs <base>`. It catches every error it
 * did not expect and exits 2.
 */

process.stderr.write('check-merge: not implemented\n');
process.exitCode = 2;
