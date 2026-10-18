/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a cleaned body's settings lines, each found as the
 * commit-message checker finds one, into what they say of the commit's
 * security review.
 *
 * @typedef {import('./types.mjs').DialReading} DialReading
 */

/**
 * @param {readonly string[]} _body
 * @returns {DialReading}
 */
export default function readCommitDials(_body) {
	throw new Error('readCommitDials: not implemented');
}
