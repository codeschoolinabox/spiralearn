/**
 * The oracle's two worktree lines as the values it prints, from its four git
 * calls as run (scripts/DOCS.md § Measured-facts oracle). Pure: it reads its
 * argument and changes nothing.
 *
 * @typedef {import('./types.mjs').WorktreeRuns} WorktreeRuns
 * @typedef {import('./types.mjs').WorktreeValues} WorktreeValues
 */

/**
 * @param {WorktreeRuns} _runs
 * @returns {WorktreeValues}
 */
export default function renderWorktreeLines(_runs) {
	throw new Error('renderWorktreeLines: not implemented');
}
