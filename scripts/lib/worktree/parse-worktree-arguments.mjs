/**
 * The Read phase of both commands (scripts/DOCS.md § Agent worktrees): the
 * arguments into a branch name, or the invocation or bad-name refusal with its fix.
 *
 * @typedef {import('./types.mjs').WorktreeInvocationResult} WorktreeInvocationResult
 */

/**
 * @param {readonly string[]} _args The arguments after the script's path.
 * @returns {WorktreeInvocationResult}
 */
export default function parseWorktreeArguments(_args) {
	throw new Error('parseWorktreeArguments: not implemented');
}
