/**
 * The Check phase (scripts/DOCS.md § Commit-message checker): the
 * settings-line check (`error` when no settings line is recognized), the pin
 * check (`error` when the pin count is above zero and the body carries no
 * pin-change line) and the word-ceiling check (`advisory` above 250 body
 * words). Each finding's message carries its fix; the settings-line fix shows
 * the form with every dial at its default and the module's twin-doc value to
 * fill in, and the pin fix asks for the human's sign-off, cited.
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
