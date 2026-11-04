/**
 * The Render phase (scripts/DOCS.md § Context gauge): the handoff notice for a
 * context size at or past the bound, or `null` below it.
 *
 * - **Output** — when `contextSize` is at or past `bound`, exactly this line,
 *   with no trailing newline (the entry adds it):
 *
 *   ```text
 *   context gauge: this session's context size is <n> tokens, at or past the <bound> bound — hand off at the next clean boundary (.claude/skills/handoff/SKILL.md § Handoff agency).
 *   ```
 *
 *   `<n>` is `contextSize` and `<bound>` is `bound`, each written in decimal
 *   digits with a comma before every group of three digits counted from the
 *   right — `0`, `999`, `1,000`, `500,000`, `1,234,567` — the same whatever
 *   the process's locale; `-0` is written `0`.
 * - **`null`** — when `contextSize` is below `bound`, or when either argument
 *   is not a non-negative safe integer (a fraction, a negative number, `NaN`,
 *   an infinity, a number past `Number.MAX_SAFE_INTEGER`, or not a number).
 * - **Never throws.**
 *
 * It runs on the hook's `node` — v20.11.0, measured on 2026-11-04 — so it
 * uses no API newer than Node 20.11.
 *
 * @param {number} contextSize The context size, in tokens.
 * @param {number} bound The bound, in tokens.
 * @returns {string | null}
 */
export default function renderNotice(contextSize, bound) {
	if (
		!isNonNegativeSafeInteger(contextSize) ||
		!isNonNegativeSafeInteger(bound)
	) {
		return null;
	}
	if (contextSize < bound) {
		return null;
	}
	return `context gauge: this session's context size is ${withCommas(contextSize)} tokens, at or past the ${withCommas(bound)} bound — hand off at the next clean boundary (.claude/skills/handoff/SKILL.md § Handoff agency).`;
}

/**
 * @param {number} value Not trusted to be one: a caller may pass anything.
 * @returns {boolean}
 */
function isNonNegativeSafeInteger(value) {
	return Number.isSafeInteger(value) && value >= 0;
}

/**
 * @param {number} count A non-negative safe integer.
 * @returns {string}
 */
function withCommas(count) {
	return String(count).replace(/\B(?=(\d{3})+(?!\d))/gu, ',');
}
