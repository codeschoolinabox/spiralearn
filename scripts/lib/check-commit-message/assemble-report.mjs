/**
 * The Report phase (scripts/DOCS.md § Commit-message checker): findings
 * become text and an exit status. Any `error` sets exit 1; an `advisory` is
 * printed and never changes the exit.
 *
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Report} Report
 */

/**
 * @param {Finding[]} _findings
 * @returns {Report}
 */
export default function assembleReport(_findings) {
	throw new Error('assembleReport: not implemented');
}
