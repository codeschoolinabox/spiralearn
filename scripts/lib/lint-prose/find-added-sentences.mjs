/**
 * The prose lint's Added phase (scripts/DOCS.md § Prose lint): a file's text
 * into the sentences whose text the existing set does not hold.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 */

/**
 * @param {string} _text A given file's text, whole.
 * @param {ReadonlySet<string>} _existing The base's sentence texts.
 * @returns {Sentence[]}
 */
export default function findAddedSentences(_text, _existing) {
	throw new Error('findAddedSentences: not implemented');
}
