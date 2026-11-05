/**
 * The make command's Judge phase (scripts/DOCS.md § Agent worktrees): the make
 * facts into every refusal that applies, or ready with its notices.
 *
 * @typedef {import('./types.mjs').MakeFacts} MakeFacts
 * @typedef {import('./types.mjs').WorktreeJudgement} WorktreeJudgement
 */

/**
 * @param {MakeFacts} _facts
 * @returns {WorktreeJudgement}
 */
export default function judgeMakeFacts(_facts) {
	throw new Error('judgeMakeFacts: not implemented');
}
