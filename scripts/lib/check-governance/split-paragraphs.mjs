/**
 * The paragraphs of a parsed document's fence-blanked lines, in order, each
 * flattened across its line wraps.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').Paragraph} Paragraph
 */

/**
 * @param {ParsedDocument} _parsedDocument Its fence-blanked `lines` and its
 *   `headings`.
 * @returns {Paragraph[]}
 */
export default function splitParagraphs(_parsedDocument) {
	throw new Error('splitParagraphs: not implemented');
}
