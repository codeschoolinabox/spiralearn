/**
 * The worktree registered at `.worktrees/<branch>`, read from git's `-z`
 * listing for the remove command's Inspect (scripts/DOCS.md § Agent
 * worktrees). Pure: it reads its arguments and changes nothing.
 *
 * @typedef {import('./types.mjs').RegisteredWorktree} RegisteredWorktree
 */

/**
 * @param {string} _listing The stdout of `git worktree list --porcelain -z`.
 * @param {string} _topLevel The shared tree's top level, absolute.
 * @param {string} _branch The branch name, as given.
 * @returns {RegisteredWorktree}
 */
export default function readRegisteredWorktree(_listing, _topLevel, _branch) {
	throw new Error('readRegisteredWorktree: not implemented');
}
