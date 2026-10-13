/**
 * The review packet's moved-positional listing: a sentence the change moved
 * that carries a position word.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listMovedPositional(_docs, _baselineDocs) {
	throw new Error('listMovedPositional: not implemented');
}
