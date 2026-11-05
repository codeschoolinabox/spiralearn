/**
 * The remove command's Judge phase (scripts/DOCS.md § Agent worktrees): the
 * remove facts into every refusal that applies, or ready.
 *
 * @typedef {import('./types.mjs').RemoveFacts} RemoveFacts
 * @typedef {import('./types.mjs').WorktreeJudgement} WorktreeJudgement
 */

/**
 * @param {RemoveFacts} _facts
 * @returns {WorktreeJudgement}
 */
export default function judgeRemoveFacts(_facts) {
	throw new Error('judgeRemoveFacts: not implemented');
}
