/**
 * The prose lint's Report phase (scripts/DOCS.md § Prose lint): the findings
 * into the lines the lint prints, with no prefix.
 *
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {readonly Finding[]} _findings Every file's, in the order the files
 *   were given, then by line.
 * @param {number} _fileCount How many files were given.
 * @returns {string[]}
 */
export default function renderReport(_findings, _fileCount) {
	throw new Error('renderReport: not implemented');
}
