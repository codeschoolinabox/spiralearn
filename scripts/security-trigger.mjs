#!/usr/bin/env node
/**
 * The security trigger's thin entry (scripts/DOCS.md § Security trigger):
 * `node scripts/security-trigger.mjs [--sha <sha>] [-- <path>…]`, run by hand
 * or as `npm run check:security-trigger`. Every process and git touch lives
 * here and in lib/security-trigger/read-change.mjs; the judgement is pure.
 *
 * 1. Load — reads its arguments: none (the staged change), `--sha <sha>` once
 *    (one commit against its parent), and `--` followed by at least one
 *    repo-relative path (only those paths); any other argument, `--sha`
 *    without a value or given twice, or `--` with no path after it, is
 *    refused. Then `readChange` reads the change, from the process's working
 *    directory and in its environment — inside a git hook, the hook index;
 *    a given path that matches no listed record is refused there.
 * 2. Judge — `judgeTrigger` turns the change into the trigger result.
 * 3. Report — on stdout, one `fired: <kind> <path>[:<line>] — <detail>` line
 *    per reason (`:<line>` only for a reason with a line), one `governance
 *    document: <path> — checklist 6, fresh, with its security item` line per
 *    governance document, then `trigger: fired (<n>)`, `<n>` the number of
 *    reasons, or `trigger: not fired`. Exit status 3 when the trigger fired,
 *    0 when it did not — set from the trigger result, never read back from
 *    the printed text, so an added line holding `trigger: not fired` still
 *    exits 3.
 *
 * Every line it prints, on stdout or stderr, passes `escapeText`
 * (lib/check-governance/escape-text.mjs). It fails closed: anything that
 * stops it from finishing — a refused argument, a refused sha or path, a
 * merge commit, a failing git call, a patch that does not pair with its
 * listing or its numstat — prints `security-trigger: <cause>` on stderr and
 * sets exit status 1, never printing `trigger: not fired`. It catches every
 * error, and sets `process.exitCode` rather than calling `process.exit()`, so
 * nothing it has written is cut off.
 */

process.stderr.write('security-trigger: not implemented\n');
process.exitCode = 2;
