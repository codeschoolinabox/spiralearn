/**
 * The Read phase (scripts/DOCS.md § Merge check): the check's arguments into
 * what it was asked, or the invocation refusal with its fix.
 *
 * @typedef {import('./types.mjs').MergeInvocationResult} MergeInvocationResult
 */

/**
 * @param {readonly string[]} _args
 * @returns {MergeInvocationResult}
 */
export default function parseMergeArguments(_args) {
	throw new Error('parseMergeArguments: not implemented');
}
