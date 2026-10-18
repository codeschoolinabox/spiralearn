/**
 * The push coverage check's Judge phase (scripts/DOCS.md § Push coverage
 * check): the range's commit facts into each commit's status and why, the
 * counts, and the lines that cover nothing.
 *
 * @typedef {import('./types.mjs').CommitFacts} CommitFacts
 * @typedef {import('./types.mjs').CoverageResult} CoverageResult
 */

/**
 * @param {readonly CommitFacts[]} _commits
 * @returns {CoverageResult}
 */
export default function judgeCoverage(_commits) {
	throw new Error('judgeCoverage: not implemented');
}
