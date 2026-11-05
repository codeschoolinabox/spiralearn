/**
 * The oracle's worktree lines, condensed (scripts/DOCS.md § Measured-facts
 * oracle): the agent worktrees under `.worktrees/` with their branches, and
 * the local branches merged into HEAD's branch that no worktree holds.
 *
 * @typedef {import('./types.mjs').WorktreeFactsInput} WorktreeFactsInput
 * @typedef {import('./types.mjs').WorktreeLines} WorktreeLines
 */

/**
 * @param {WorktreeFactsInput} _input
 * @returns {WorktreeLines}
 */
export default function condenseWorktrees(_input) {
	throw new Error('condenseWorktrees: not implemented');
}
