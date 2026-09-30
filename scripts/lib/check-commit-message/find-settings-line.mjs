/**
 * The settings line's recognition contract, implemented as written in
 * scripts/README.md § Commit-message checker: a body line whose first
 * non-blank text is `work:` starts it; the rest of its paragraph, joined with
 * single spaces, extends it to the first whole word `prospective` or
 * `retrospective`; within that extent `work:` and `twin-doc:` must each carry
 * a value — at least one ASCII letter or digit, so a separator alone is none —
 * in that order, before the word. `ceremony:` may be present or absent; beyond
 * that, separators, a value's content and annotations are not judged.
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

// The lazy work and twin-doc values stop at the first key that follows them,
// so a `ceremony:` field is read as a field, never as the twin-doc value.
const SHAPE = /^work:(.*?)twin-doc:(.*?)(?:ceremony:.*)?(?:pro|retro)spective$/;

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
	const shape = SHAPE.exec(extent);
	if (shape === null) return false;

	const [, workValue, twinDocValue] = shape;
	return isValue(workValue) && isValue(twinDocValue);
}

/**
 * @param {string} text
 * @returns {boolean} At least one ASCII letter or digit.
 */
function isValue(text) {
	return /[A-Za-z0-9]/.test(text);
}
