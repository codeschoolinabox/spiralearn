/**
 * The prose lint's Judge phase (scripts/DOCS.md § Prose lint): one file's
 * added sentences into its findings, by counting each sentence's words
 * against the thresholds in lint-settings.mjs. Pure: it reads its arguments
 * and changes nothing.
 *
 * A sentence with more than `warn` (30) words is a finding: level `block`
 * where it has more than `block` (45), else `warn`. A sentence of 30 words or
 * fewer gives none. Each finding carries the path as given, the sentence's
 * line, its word count, its level, and its `opening`: its first
 * `openingWords` (8) words joined by one space. Findings keep the sentences'
 * order.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {string} _path The file, as given.
 * @param {readonly Sentence[]} _sentences Its added sentences, each with its
 *   words.
 * @returns {Finding[]}
 */
export default function judgeSentences(_path, _sentences) {
	throw new Error('judgeSentences: not implemented');
}
