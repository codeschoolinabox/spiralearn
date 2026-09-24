/**
 * The Report phase (scripts/DOCS.md § Staged-format checker): format
 * outcomes become findings and an exit status. Every unformatted or
 * unparseable path is one `error` finding carrying its fix; a formatted path
 * reports nothing.
 *
 * @typedef {import('./types.mjs').PathOutcome} PathOutcome
 * @typedef {import('./types.mjs').Report} Report
 */

/**
 * @param {PathOutcome[]} _outcomes
 * @returns {Report}
 */
export default function assembleReport(_outcomes) {
	throw new Error('assembleReport: not implemented');
}
