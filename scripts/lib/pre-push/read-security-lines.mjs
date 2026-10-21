/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a body's security review lines, each with its kind, its
 * level, the commits it names and its last verdict, in body order. Pure.
 *
 * - **Start** — a body line whose first non-blank text is `security diff` or
 *   `security trace`, in that case, the level word followed by no ASCII letter
 *   or digit (so `security tracer` starts none). Its `level` is that word; its
 *   `text` the start line as the body holds it.
 * - **Extent** — the start line and each line after it, up to but not
 *   including the first line that is empty or holds only whitespace, or whose
 *   first non-blank text opens, in the case shown: `work:` (a settings line);
 *   another start; `full review`; or a review's name, whatever follows it —
 *   `checklist ` and a digit from 1 to 8 followed by no digit (so `checklist
 *   10` is none), or `re-verify of`; or, in any case (history writes `AR-5` and `ar-5`), `AR-` and a digit, or a
 *   retired long name: `design challenge`, `architectural sketch`, `test
 *   strategy`, `implementation audit`. The extent's
 *   lines, each trimmed, are joined with single spaces before anything below
 *   is read from them.
 * - **Kind**, from the start line alone:
 *   - `pass` — it is a pass line as the commit-message hook reads one: first
 *     non-blank text `security <level> (staged)`, optionally `, fresh`, then
 *     `: `, a verdict and a percentage, and naming no SHA — no match of
 *     `/\b[0-9a-f]{7,}\b/i` anywhere on it;
 *   - `names` — otherwise, its first non-blank text is `security <level>,`;
 *   - `other` — any other form (`security trace: PROCEED 93%`, a `(staged)`
 *     line naming a SHA or with other text before its colon).
 * - **Names** — every match of `/\b[0-9a-f]{7,}\b/gi` in the joined extent,
 *   lower-cased, in order, repeats kept; for every kind.
 * - **Range** — `namesRange` is `true` when the joined extent holds `..` or
 *   `...` touching a name: a name, optionally followed by `^` or `~` and
 *   digits, then the dots (`1a2b3c4..5d6e7f8`, `1a2b3c4^..5d6e7f8`,
 *   `29048d3d..`); or the dots and then a name (`HEAD..1a2b3c4`). It fails
 *   closed: such a line covers nothing.
 * - **Last verdict** — the last match of `/\b(PROCEED|CONSIDER|PAUSE) \d+%/`
 *   in the joined extent — so a verdict wrapped to a later line of the extent
 *   counts — its word; `null` when there is none.
 *
 * @typedef {import('./types.mjs').SecurityLine} SecurityLine
 */

/**
 * @param {readonly string[]} body A cleaned message's body.
 * @returns {SecurityLine[]}
 */
export default function readSecurityLines(body) {
	return body.flatMap(function readStartAt(line, index) {
		const start = START.exec(line);
		if (start === null) return [];
		const level = start[1] === 'diff' ? 'diff' : 'trace';
		const extent = readExtent(body, index);
		return [
			{
				kind: readKind(line),
				level,
				names: (extent.match(NAME) ?? []).map(lowerCase),
				namesRange: RANGE.test(extent),
				lastVerdict: readLastVerdict(extent),
				text: line,
			},
		];
	});
}

/**
 * The start line and each line after it up to the first that ends the extent,
 * each trimmed and joined with single spaces.
 *
 * @param {readonly string[]} body
 * @param {number} startIndex
 * @returns {string}
 */
function readExtent(body, startIndex) {
	const after = body.slice(startIndex + 1);
	const endIndex = after.findIndex(isExtentEnd);
	const kept = endIndex === -1 ? after : after.slice(0, endIndex);
	return [body[startIndex], ...kept].map(trimLine).join(' ');
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isExtentEnd(line) {
	return (
		line.trim() === '' ||
		ENDS_AS_SHOWN.test(line.trimStart()) ||
		ENDS_IN_ANY_CASE.test(line.trimStart())
	);
}

/**
 * @param {string} startLine
 * @returns {SecurityLine['kind']}
 */
function readKind(startLine) {
	if (PASS_LINE.test(startLine) && !SHA.test(startLine)) return 'pass';
	return NAMES_LINE.test(startLine) ? 'names' : 'other';
}

/**
 * @param {string} extent
 * @returns {SecurityLine['lastVerdict']}
 */
function readLastVerdict(extent) {
	const lastMatch = [...extent.matchAll(VERDICT)].at(-1);
	if (lastMatch === undefined) return null;
	if (lastMatch[1] === 'PROCEED') return 'PROCEED';
	return lastMatch[1] === 'CONSIDER' ? 'CONSIDER' : 'PAUSE';
}

/**
 * @param {string} line
 * @returns {string}
 */
function trimLine(line) {
	return line.trim();
}

/**
 * @param {string} text
 * @returns {string}
 */
function lowerCase(text) {
	return text.toLowerCase();
}

const START = /^\s*security (diff|trace)(?![A-Za-z0-9])/;

// Ends the extent in the case shown (the Extent bullet of this file's JSDoc).
const ENDS_AS_SHOWN =
	/^(?:work:|security (?:diff|trace)(?![A-Za-z0-9])|full review|checklist [1-8](?!\d)|re-verify of)/;

// Ends the extent in any case: history writes `AR-5` and `ar-5`, and the
// retired long names.
const ENDS_IN_ANY_CASE =
	/^(?:ar-\d|design challenge|architectural sketch|test strategy|implementation audit)/i;

// The commit-message hook's pass line (check-body-lines.mjs), kept equal to it
// by the property test.
const PASS_LINE =
	/^\s*security (?:diff|trace) \(staged\)(?:, fresh)?: (?:PROCEED|CONSIDER|PAUSE) \d+%/;

const NAMES_LINE = /^\s*security (?:diff|trace),/;

const SHA = /\b[0-9a-f]{7,}\b/i;

const NAME = /\b[0-9a-f]{7,}\b/gi;

// A name, optionally then `^` or `~` and digits, then the dots; or the dots,
// then a name.
const RANGE = /\b[0-9a-f]{7,}\b(?:[\^~]\d*)?\.\.|\.\.[0-9a-f]{7,}\b/i;

const VERDICT = /\b(PROCEED|CONSIDER|PAUSE) \d+%/g;
