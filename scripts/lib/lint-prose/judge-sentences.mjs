/**
 * The prose lint's Judge phase (scripts/DOCS.md § Prose lint): one file's
 * added sentences into its findings, by counting each sentence's words
 * against the thresholds in lint-settings.mjs.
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
