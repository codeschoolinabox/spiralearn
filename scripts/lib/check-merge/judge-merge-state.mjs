/**
 * The Judge phase (scripts/DOCS.md § Merge check): what the check read into
 * every refusal that applies, or ready; given the expected tips, a branch or a
 * tip that moved is refused too.
 *
 * @typedef {import('./types.mjs').MergeFacts} MergeFacts
 * @typedef {import('./types.mjs').ExpectedTips} ExpectedTips
 * @typedef {import('./types.mjs').MergeJudgement} MergeJudgement
 */

/**
 * @param {MergeFacts} _facts
 * @param {ExpectedTips} [_expected]
 * @returns {MergeJudgement}
 */
export default function judgeMergeState(_facts, _expected) {
	throw new Error('judgeMergeState: not implemented');
}
