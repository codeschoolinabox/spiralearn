/**
 * The Inspect phase's pure step (scripts/DOCS.md § Merge check): the
 * worktree's status, as `git status --porcelain=v1 -z` prints it, into the
 * paths the worktree holds uncommitted.
 */

/**
 * @param {string} _output
 * @returns {string[]}
 */
export default function parseStatusPaths(_output) {
	throw new Error('parseStatusPaths: not implemented');
}
