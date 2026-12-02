/**
 * The prose lint's Added phase (scripts/DOCS.md § Prose lint): a file's text
 * into the sentences whose text the existing set does not hold. Pure: it reads
 * its arguments and changes nothing.
 *
 * Its sentences are `extractSentences(text)`'s, so a text that is a base blob
 * unchanged, or only reflowed, has none added. Order is kept, and a new
 * sentence written twice is given back twice.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 */

import extractSentences from './extract-sentences.mjs';

/**
 * @param {string} text A given file's text, whole.
 * @param {ReadonlySet<string>} existing The base's sentence texts.
 * @returns {Sentence[]}
 */
export default function findAddedSentences(text, existing) {
	return extractSentences(text).filter(
		(sentence) => !existing.has(sentence.text),
	);
}
