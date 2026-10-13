/**
 * Each parsed document read for its pointers — its sections, its blocks, each
 * link resolved against the documents given and each quoted span.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 */

/**
 * @param {ParsedDocument[]} _parsedDocs The whole corpus, parsed.
 * @returns {OutlinedDocument[]}
 */
export default function outlineDocuments(_parsedDocs) {
	throw new Error('outlineDocuments: not implemented');
}
