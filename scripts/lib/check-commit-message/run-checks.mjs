/**
 * The Check phase's message checks (scripts/DOCS.md § Commit-message
 * checker), beside the ruling-label and body-line checks the entry runs after
 * them. Each finding's message carries its fix.
 *
 * - **Settings-line check** — each of these is one `error`, in this order:
 *   no settings line recognized in the body — its message is
 *   `no settings line in the body; add one: ` followed by the form with every
 *   dial at its default and two values to fill in, the module's `twin-doc`
 *   value and the session's model alias, the `review` dial's default, and
 *   nothing after it:
 *   `work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: <the session's alias> · security: off · prospective (the human's dials, an unset one at its default)`;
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
	const { body, subjectLines = [] } = message;

	/** @type {Finding[]} */
	const findings = [];

	// 1. Settings-line check: none, more than one, the retired key.
	const settingsLines = findSettingsLines(body);
	if (settingsLines.length === 0) {
		findings.push(
			createFinding(messageFile, 'settings-line', 'error', SETTINGS_LINE_FIX),
		);
	}
	if (settingsLines.length > 1) {
		findings.push(
			createFinding(messageFile, 'settings-line', 'error', MORE_THAN_ONE_FIX),
		);
	}
	if (settingsLines.some(hasCeremonyKey)) {
		findings.push(
			createFinding(messageFile, 'settings-line', 'error', CEREMONY_FIX),
		);
	}

	// 2. Pin check.
	if (pinCount > 0 && !body.some(isPinChangeLine)) {
		findings.push(createFinding(messageFile, 'pin', 'error', PIN_FIX));
	}

	// 3. Word-ceiling check: the subject's first line is the only one skipped.
	const wordedLines = [...subjectLines.slice(1), ...body];
	if (countWords(wordedLines) > WORD_CEILING) {
		findings.push(
			createFinding(messageFile, 'word-ceiling', 'error', WORD_CEILING_FIX),
		);
	}

	return findings;
}

const WORD_CEILING = 250;

const START_KEY = 'work:';

const PIN_CHANGE_LINE = /^\s*pin-change:\s*\S/;

// The separator before the key is what makes it whole, so `preceremony:` is
// not the key; the extent ends at the direction word, so a `ceremony:` after
// it is never seen.
const CEREMONY_KEY = /[·,;\s]ceremony:/;

const SETTINGS_LINE_FIX =
	"no settings line in the body; add one: work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: <the session's alias> · security: off · prospective (the human's dials, an unset one at its default)";

const MORE_THAN_ONE_FIX =
	'more than one settings line in the body, a fenced or quoted example line included, and an earlier one could set the dials the other checks read; keep one';

const CEREMONY_FIX = 'the retired ceremony key — write the dials';

const PIN_FIX =
	"the commit removes pin markers; add a body line `pin-change: <the human's sign-off, cited>`";

const WORD_CEILING_FIX = `the body is above ${WORD_CEILING} words; trim it`;

/**
 * Each start line is handed to `findSettingsLine` with only the lines up to
 * the next start line, so an unrecognized start line cannot reach past the
 * next one and recognize it a second time.
 *
 * @param {string[]} body
 * @returns {string[]} Every recognized settings line, flattened, in body
 *   order.
 */
function findSettingsLines(body) {
	const startIndexes = body.flatMap((line, index) =>
		isStartLine(line) ? [index] : [],
	);

	return startIndexes
		.map((start, position) =>
			findSettingsLine(body.slice(start, startIndexes[position + 1])),
		)
		.filter((line) => line !== null);
}

/**
 * @param {string} line
 * @returns {boolean} The line's first non-blank text is `work:`.
 */
function isStartLine(line) {
	return line.trimStart().startsWith(START_KEY);
}

/**
 * @param {string} settingsLine A recognized line, cut at its direction word.
 * @returns {boolean} The whole `ceremony:` key, after a separator.
 */
function hasCeremonyKey(settingsLine) {
	return CEREMONY_KEY.test(settingsLine);
}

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
 * @param {string[]} lines
 * @returns {number} The whitespace-separated tokens of every line.
 */
function countWords(lines) {
	return lines.join(' ').split(/\s+/).filter(Boolean).length;
}
