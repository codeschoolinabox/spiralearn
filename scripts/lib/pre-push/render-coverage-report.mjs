/**
 * The push coverage check's Report phase (scripts/DOCS.md § Push coverage
 * check): the result and the range judged into the lines printed — the
 * header, the listed and owed commits, the lines that cover nothing, then the
 * result line.
 *
 * @typedef {import('./types.mjs').CoverageResult} CoverageResult
 * @typedef {import('./types.mjs').CoverageRange} CoverageRange
 */

/**
 * @param {CoverageResult} _result
 * @param {CoverageRange} _range
 * @returns {string}
 */
export default function renderCoverageReport(_result, _range) {
	throw new Error('renderCoverageReport: not implemented');
}
