/**
 * The not-yet-ruled listing (scripts/README.md § Scope of each check): in
 * `HUMANS.md` — the root file, no other — each `Not yet ruled` mark on a
 * changed line is listed, so the author checks by hand that the change added
 * no reading under it — a reading of their own goes to the human as an ask
 * (DEV.md § Ruling provenance). It judges nothing.
 *
 * - A mark is the words `Not`, `yet`, `ruled`, in that case, separated by
 *   whitespace that may wrap a line (`Not yet` ending one line, `ruled`
 *   opening the next) but holds no blank line; `not yet ruled` in lower case
 *   is not one. Fenced lines arrive blank and hold none.
 * - A mark is on a changed line when any line it spans is one `changedLines`
 *   lists for `HUMANS.md`.
 *
 * Each mark listed is one `advisory` with the check `not-yet-ruled`, at the
 * line holding its `Not`, its message naming the mark and the check the
 * author owes; in line order.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').ChangedLines} ChangedLines
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {ParsedDocument[]} parsedDocs
 * @param {ChangedLines} changedLines
 * @returns {Finding[]}
 */
export default function checkNotYetRuled(parsedDocs, changedLines) {
	// A path the change does not touch is absent, and `new Set(undefined)` is
	// empty.
	const changed = new Set(changedLines[HUMANS_PATH]);
	return parsedDocs
		.filter((doc) => doc.path === HUMANS_PATH)
		.flatMap((doc) => findMarks(doc.lines))
		.filter((mark) => mark.spannedLines.some((line) => changed.has(line)))
		.map((mark) => listMark(mark.line));
}

const HUMANS_PATH = 'HUMANS.md';

// Between two words: spaces and tabs, or a single line break with any spaces
// and tabs around it — two line breaks would hold a blank line between them.
const MARK =
	/\bNot(?:[^\S\n]+|[^\S\n]*\n[^\S\n]*)yet(?:[^\S\n]+|[^\S\n]*\n[^\S\n]*)ruled\b/g;

/**
 * @param {string[]} lines A parsed document's fence-blanked lines.
 * @returns {{ line: number, spannedLines: number[] }[]} Each mark, in text
 *   order: the 1-based line holding its `Not`, and every line it spans.
 */
function findMarks(lines) {
	const text = lines.join('\n');
	return [...text.matchAll(MARK)].map(function locateMark(match) {
		const line = text.slice(0, match.index).split('\n').length;
		const lineBreaks = match[0].split('\n').length - 1;
		const spannedLines = Array.from(
			{ length: lineBreaks + 1 },
			(_unused, step) => line + step,
		);
		return { line, spannedLines };
	});
}

/**
 * @param {number} line
 * @returns {Finding}
 */
function listMark(line) {
	return {
		path: HUMANS_PATH,
		line,
		check: 'not-yet-ruled',
		severity: 'advisory',
		message:
			'"Not yet ruled" mark on a changed line — check by hand that the change added no reading under it: a new reading goes to the human as an ask',
	};
}
