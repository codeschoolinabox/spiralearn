/**
 * The quote-source and quote-orphaned checks: a quote beside a link that its
 * cited section no longer says, and a quote whose unquoted source the change
 * removed from the corpus.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function checkQuoteSources(_docs, _baselineDocs) {
	throw new Error('checkQuoteSources: not implemented');
}
