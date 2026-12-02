/**
 * The prose lint's Read phase (scripts/DOCS.md § Prose lint): the command's
 * arguments into the base and the paths, or a refusal.
 *
 * @typedef {import('./types.mjs').Invocation} Invocation
 */

/**
 * @param {readonly string[]} _args The arguments after the script's name.
 * @returns {Invocation}
 */
export default function parseLintArguments(_args) {
	throw new Error('parseLintArguments: not implemented');
}
