/**
 * One line with its inline code spans blanked, its length kept — the parse's
 * per-line rule, shared by the parse and the outline (scripts/DOCS.md
 * § Governance checker, § Constraints: "inline code spans never span lines").
 * Pure.
 *
 * - **Double spans first** — scanning left to right, each two adjacent
 *   backticks wherever they stand (a third beside them included), at least
 *   one character other than a carriage return, U+2028 or U+2029, and the
 *   first two adjacent backticks after it become spaces, one per character.
 * - **Then single spans** — in what is left, scanning left to right, each
 *   backtick, every character up to the next backtick (none at all allowed:
 *   two adjacent backticks are an empty span) and that backtick become
 *   spaces, one per character.
 * - Every other character is kept where it stands, so a column in the result
 *   is the same column in the line; an unpaired backtick is kept.
 * - **Stated limit** — a backslash before a backtick escapes nothing: it reads
 *   as a backtick (scripts/DOCS.md § Constraints).
 *
 * @param {string} line One line, no line break in it.
 * @returns {string}
 */
export default function blankCodeSpans(line) {
	// WHY `.`: without the `s` flag it matches every character but a line
	// terminator — with no newline in the line, a carriage return, U+2028 or
	// U+2029 — so a double span never closes across one; the lazy `+?` closes
	// it at the first two adjacent backticks after its first character.
	const doublesBlanked = line.replace(/``.+?``/g, blankSpan);
	return doublesBlanked.replace(/`[^`]*`/g, blankSpan);
}

/**
 * @param {string} span
 * @returns {string} One space per character of the span.
 */
function blankSpan(span) {
	return ' '.repeat(span.length);
}
