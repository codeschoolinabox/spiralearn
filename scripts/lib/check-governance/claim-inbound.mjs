/**
 * The review packet's claim-inbound listing: a claim about a section the
 * change rewrote.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listClaimInbound(_docs, _baselineDocs) {
	throw new Error('listClaimInbound: not implemented');
}
