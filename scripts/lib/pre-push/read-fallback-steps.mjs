/**
 * The Fallback phase's read (scripts/DOCS.md § Pre-push hook): the named job's
 * `run:` steps as fallback steps, in order, less the excluded commands (human
 * ruling 2026-09-29, "Read ci.yml at run time"). It reads the steps through an
 * allow-list and the workflow and job around them through a deny-list, and
 * throws, naming the line, on a step outside the allow-list or a denied key, so
 * no step is misrun or skipped silently — the hook then fails closed:
 * - only the named job's `steps:` are read; a `defaults:` or `env:` at the
 *   workflow or job level, and an `if:`, `container:`, `services:` or
 *   `strategy:` on the job, throw; any other workflow or job key but `jobs:`
 *   and `steps:` (`name:`, `on:`, `runs-on:`, `permissions:`) is read past
 *   with its keys unread;
 * - a comment line, and any line inside a read-past key or a `with:` block, is
 *   read past whole, a trailing comment included; a trailing comment on a line
 *   the reader interprets (`jobs:`, the job, `steps:`, a `run:` line, or a key
 *   directly under a step) throws, a `uses:` line excepted;
 * - a run step is exactly `- run: <tokens>`, every token from letters, digits
 *   and `@ % + = : , . / _ -` (so no quote, `&`, `|`, `;`, `$`, `#`, `>` or
 *   `<`: nothing that needs a shell), split on single spaces;
 * - the only key allowed under a run step is `continue-on-error: true`, which
 *   marks it not blocking;
 * - a `- uses:` step is skipped, and may carry only a `with:` block, whose
 *   nested keys are not read; its `uses:` line may end in a comment; any other
 *   key under it throws;
 * - no step may carry a `name:`.
 *
 * @typedef {import('./types.mjs').FallbackStep} FallbackStep
 */

/**
 * @param {string} _workflow The workflow file's text.
 * @param {string} _job The job whose steps are read.
 * @param {readonly (readonly string[])[]} _excluded The excluded commands,
 *   each compared whole.
 * @returns {FallbackStep[]}
 */
export default function readFallbackSteps(_workflow, _job, _excluded) {
	throw new Error('readFallbackSteps: not implemented');
}
