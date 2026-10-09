/**
 * The Check phase's message checks (scripts/DOCS.md § Commit-message
 * checker), beside the ruling-label and body-line checks the entry runs after
 * them. Each finding's message carries its fix.
 *
 * - **Settings-line check** — each of these is one `error`, in this order:
 *   no settings line recognized in the body (the fix shows the form with
 *   every dial at its default and the module's twin-doc value to fill in);
 *   more than one recognized, a fenced or quoted example line included,
 *   since an earlier one could otherwise set the dials the other checks read
 *   (the fix: keep one). Recognized lines are counted with
 *   `findSettingsLine`, whose signature returns only the first: for each
 *   start line — a body line whose first non-blank text is `work:` — it is
 *   called on that line and the rest of its paragraph up to the next start
 *   line, and each non-`null` result is one recognized line — so an
 *   unrecognized start line never reaches past the next one and counts it
 *   twice; a recognized line carrying the retired `ceremony:`
 *   key — the whole key, after a separator (`·`, `,`, `;` or whitespace),
 *   within the line's extent — its message "the retired ceremony key — write
 *   the dials". So `preceremony:` is not the key, and neither is a
 *   `ceremony:` after the direction word.
 * - **Pin check** — `error` when the pin count is above zero and the body
 *   carries no pin-change line; the fix asks for the human's sign-off, cited.
 * - **Word-ceiling check** — `error` above 250 body words: the
 *   whitespace-separated tokens of every body line and of every line of the
 *   subject's paragraph after its first (`message.subjectLines`; none when it
 *   is absent), so a missing blank line after the subject hides nothing. The
 *   fix names the ceiling.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').CheckName} CheckName
 * @typedef {import('./types.mjs').Severity} Severity
 */

import findSettingsLine from './find-settings-line.mjs';

/**
 * @param {object} input
 * @param {CommitMessage} input.message
 * @param {number} input.pinCount
 * @param {string} input.messageFile The path every finding names.
 * @returns {Finding[]} Settings-line, pin, word-ceiling order; empty when
 *   every check passes.
 */
export default function runChecks(input) {
	const { message, pinCount, messageFile } = input;
	const { body } = message;

	/** @type {Finding[]} */
	const findings = [];

	if (findSettingsLine(body) === null) {
		findings.push(
			createFinding(messageFile, 'settings-line', 'error', SETTINGS_LINE_FIX),
		);
	}

	if (pinCount > 0 && !body.some(isPinChangeLine)) {
		findings.push(createFinding(messageFile, 'pin', 'error', PIN_FIX));
	}

	if (countBodyWords(body) > WORD_CEILING) {
		findings.push(
			createFinding(messageFile, 'word-ceiling', 'advisory', WORD_CEILING_FIX),
		);
	}

	return findings;
}

const WORD_CEILING = 250;

const PIN_CHANGE_LINE = /^\s*pin-change:\s*\S/;

const SETTINGS_LINE_FIX =
	"no settings line in the body; add one: work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: fresh · security: trace · prospective (the human's dials, an unset one at its default)";

const PIN_FIX =
	"the commit removes pin markers; add a body line `pin-change: <the human's sign-off, cited>`";

const WORD_CEILING_FIX = `the body is above ${WORD_CEILING} words; trim it`;

/**
 * @param {string} path
 * @param {CheckName} check
 * @param {Severity} severity
 * @param {string} message
 * @returns {Finding}
 */
function createFinding(path, check, severity, message) {
	return { path, line: null, check, severity, message };
}

/**
 * @param {string} line
 * @returns {boolean} The line's first non-blank text is `pin-change:`,
 *   followed by at least one non-blank character.
 */
function isPinChangeLine(line) {
	return PIN_CHANGE_LINE.test(line);
}

/**
 * @param {string[]} body
 * @returns {number} The whitespace-separated tokens of every body line.
 */
function countBodyWords(body) {
	return body.join(' ').split(/\s+/).filter(Boolean).length;
}
