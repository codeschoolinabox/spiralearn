/**
 * The prose lint's Report phase (scripts/DOCS.md § Prose lint): the findings
 * into the lines the lint prints, with no prefix (the entry adds
 * `lint-prose: ` and escapes each). Pure: it reads its arguments and changes
 * nothing.
 *
 * Lines, exactly:
 *
 * - one per finding, in the order given:
 *   `<path>:<line>: <level>: <words> words: <opening>…`;
 * - then one total line:
 *   `<b> block, <w> warn in <f> files (warn above <warn> words, block above <block>)`,
 *   `<b>` and `<w>` the findings of each level, `<f>` the file count, and the
 *   thresholds from lint-settings.mjs.
 *
 * No findings → the total line alone.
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
