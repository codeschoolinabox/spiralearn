/**
 * The Check phase (scripts/DOCS.md § Commit-message checker): the
 * settings-line check (`error` when no settings line is recognized), the pin
 * check (`error` when the pin count is above zero and the body carries no
 * pin-change line) and the word-ceiling check (`advisory` above 250 body
 * words). Each finding's message carries its fix; the settings-line fix shows
 * the form with the human's ceremony level left open, and the pin fix asks
 * for the human's sign-off, cited.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {object} _input
 * @param {CommitMessage} _input.message
 * @param {number} _input.pinCount
 * @param {string} _input.messageFile The path every finding names.
 * @returns {Finding[]} Settings-line, pin, word-ceiling order; empty when
 *   every check passes.
 */
export default function runChecks(_input) {
	throw new Error('runChecks: not implemented');
}
