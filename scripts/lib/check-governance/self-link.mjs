/**
 * The self-link check: a link, in citation position, to the section it sits in.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkSelfLinks(_docs) {
	throw new Error('checkSelfLinks: not implemented');
}
