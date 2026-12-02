/**
 * The prose lint's Existing and Added phases share this step (scripts/DOCS.md
 * § Prose lint): a Markdown text into its sentences, in order.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 */

/**
 * @param {string} _text A Markdown file's text, whole.
 * @returns {Sentence[]}
 */
export default function extractSentences(_text) {
	throw new Error('extractSentences: not implemented');
}
