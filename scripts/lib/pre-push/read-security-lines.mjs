/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a body's security review lines, each with its kind, its
 * level, the commits it names and its last verdict.
 *
 * @typedef {import('./types.mjs').SecurityLine} SecurityLine
 */

/**
 * @param {readonly string[]} _body
 * @returns {SecurityLine[]}
 */
export default function readSecurityLines(_body) {
	throw new Error('readSecurityLines: not implemented');
}
