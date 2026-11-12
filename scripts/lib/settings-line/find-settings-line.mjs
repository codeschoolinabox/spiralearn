/**
 * The settings line's recognition rule, which scripts/README.md § Push coverage
 * check links here: a body line whose first non-blank text is `work:` starts
 * it; the rest of its paragraph, joined with single spaces, extends it to the
 * first whole word `prospective` or `retrospective`; within that extent `work:`
 * and `twin-doc:` must each carry a value, in that order, before the word. The
 * `twin-doc` value ends at the first dial key — `ddd:`, `tests:`, `review:` or
 * `security:` — that follows a separator (`·`, `,`, `;` or whitespace), so an
 * empty `twin-doc:` followed by a dial carries no value; a key that only ends
 * in one of those words, such as `pre-review:`, or one after a character that
 * is no separator, as in `twin-doc: (review: pending)`, ends nothing. A value
 * holds at least one ASCII letter or digit, so a separator
 * alone is none, and is not — the separators `·`, `,`, `;` and whitespace
 * trimmed from both its ends — wrapped in `<…>`, so a `<…>` placeholder copied
 * unfilled is none either; `<x> none` is not wrapped. Every dial key may be
 * present or absent here. `ceremony:`, which a line made before the dials
 * carries, is no dial key: it ends no `twin-doc` value, so an empty
 * `twin-doc:` followed by `ceremony: full` takes that text as its value and
 * the line is recognized. Beyond that, separators, a value's content and
 * annotations are not judged.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 */

/**
 * @param {CommitMessage['body']} body
 * @returns {string | null} The first recognized settings line, flattened;
 *   `null` when the body has none.
 */
export default function findSettingsLine(body) {
	for (const [index, line] of body.entries()) {
		if (!isStartLine(line)) continue;

		const extent = readExtent(body, index);
		if (extent !== null && hasShape(extent)) return extent;
	}
	return null;
}

const START_KEY = 'work:';

const DIRECTION_WORD = /\b(?:pro|retro)spective\b/;

// The extent opens with the start key, so the first `twin-doc:` this finds
// ends the work value; the greedy capture runs on to the direction word the
// extent ends at, and is cut at its first dial key afterwards. Opening on a
// literal keeps a failed search linear in the extent's length. The `s` flag
// lets `.` cross a line terminator kept inside a body line, such as U+2028.
const TWIN_DOC = /twin-doc:(.*)(?:pro|retro)spective/s;

// The separator before the key is what makes it whole: `pre-review:` and
// `(review:` hold no separator before the dial word, so they end nothing.
const DIAL_KEY = /[·,;\s](?:ceremony|ddd|tests|review|security):/;

// The separators trimmed from both ends, so `<…> ·` reads as wrapped; the
// `s` flag as in TWIN_DOC.
const WRAPPED = /^[·,;\s]*<.*>[·,;\s]*$/s;

/**
 * @param {string} line
 * @returns {boolean} The line's first non-blank text is the start key.
 */
function isStartLine(line) {
	return line.trimStart().startsWith(START_KEY);
}

/**
 * The start line and the rest of its paragraph, each trimmed and joined with
 * single spaces, cut after the first direction word.
 *
 * @param {string[]} body
 * @param {number} startIndex
 * @returns {string | null} `null` when the paragraph holds no direction word.
 */
function readExtent(body, startIndex) {
	const paragraph = readParagraph(body, startIndex);
	const flattened = paragraph.map((line) => line.trim()).join(' ');

	const direction = DIRECTION_WORD.exec(flattened);
	if (direction === null) return null;

	return flattened.slice(0, direction.index + direction[0].length);
}

/**
 * @param {string[]} body
 * @param {number} startIndex
 * @returns {string[]} The lines from the start line up to the next blank line.
 */
function readParagraph(body, startIndex) {
	const rest = body.slice(startIndex);
	const blankIndex = rest.findIndex((line) => line.trim() === '');
	return blankIndex === -1 ? rest : rest.slice(0, blankIndex);
}

/**
 * @param {string} extent
 * @returns {boolean} `work:` and `twin-doc:` each carry a value, in that
 *   order, before the direction word.
 */
function hasShape(extent) {
	const twinDoc = TWIN_DOC.exec(extent);
	if (twinDoc === null) return false;

	const workValue = extent.slice(START_KEY.length, twinDoc.index);
	const [, twinDocRest] = twinDoc;
	return isValue(workValue) && isValue(cutAtDialKey(twinDocRest));
}

/**
 * @param {string} text
 * @returns {string} The text before its first dial key; all of it when it
 *   holds none.
 */
function cutAtDialKey(text) {
	const dialKey = DIAL_KEY.exec(text);
	return dialKey === null ? text : text.slice(0, dialKey.index);
}

/**
 * @param {string} text
 * @returns {boolean} At least one ASCII letter or digit, and not wrapped in
 *   `<…>`.
 */
function isValue(text) {
	return /[A-Za-z0-9]/.test(text) && !WRAPPED.test(text);
}
