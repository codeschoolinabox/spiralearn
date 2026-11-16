/**
 * The provenance check's Find phase (scripts/DOCS.md § Provenance check): one
 * file's text into the flags it holds. Pure: it reads its arguments and
 * changes nothing.
 *
 * The text splits into lines at `\n` (a `\r` before it stays in the line);
 * each line is judged alone, so a reference split across two lines is not
 * found. A line yields at most one flag per kind, in this kind order, each
 * `text` the first match of that kind on the line:
 *
 * 1. `dated-ruling` — `ruling` (any case, at a word start: `rulings`,
 *    `Ruling` included) with a date `YYYY-MM-DD` (four digits starting `20`,
 *    two, two, each at word bounds) at most 40 characters between the end of
 *    `ruling` and the date's start (the nearest such date); or such a date
 *    with at most 30 characters between its end and the start of `ruling`
 *    (the nearest such word). Of the two forms, the match that starts
 *    earliest; `text` runs from its start to its end.
 * 2. `measured-tag` — the literal `[measured:`, case for case.
 * 3. `stale-status` — any case: `when it lands` followed by one of `,` `.`
 *    `;` `:` `)`, which is not part of `text`; `not yet built`; `not built yet`; `coming soon` — each at word bounds.
 *
 * Flags come in line order, then kind order. `path` is given back as passed;
 * the empty text yields no flags.
 *
 * @typedef {import('./types.mjs').Flag} Flag
 */

const DATE = String.raw`\b20\d\d-\d\d-\d\d\b`;
const RULING_THEN_DATE = new RegExp(
	String.raw`\bruling[\s\S]{0,40}?${DATE}`,
	'i',
);
const DATE_THEN_RULING = new RegExp(
	String.raw`${DATE}[\s\S]{0,30}?\bruling`,
	'i',
);
const STALE_STATUS =
	/\bwhen it lands(?=[,.;:)])|\bnot yet built\b|\bnot built yet\b|\bcoming soon\b/i;

/**
 * @param {string} path The file, repository-relative.
 * @param {string} text Its content, whole.
 * @returns {Flag[]}
 */
export default function findFlags(path, text) {
	/** @type {Flag[]} */
	const flags = [];
	for (const [index, line] of text.split('\n').entries()) {
		/** @type {[import('./types.mjs').FlagKind, string | undefined][]} */
		const found = [
			['dated-ruling', findDatedRuling(line)],
			['measured-tag', line.includes('[measured:') ? '[measured:' : undefined],
			['stale-status', line.match(STALE_STATUS)?.[0]],
		];
		for (const [kind, matched] of found) {
			if (matched !== undefined) {
				flags.push({ path, line: index + 1, kind, text: matched });
			}
		}
	}
	return flags;
}

/**
 * @param {string} line
 * @returns {string | undefined} The earlier-starting of the two forms' matches.
 */
function findDatedRuling(line) {
	const forms = [RULING_THEN_DATE, DATE_THEN_RULING]
		.map((pattern) => pattern.exec(line))
		.filter((match) => match !== null);
	if (forms.length === 0) {
		return undefined;
	}
	return forms.reduce((first, next) =>
		next.index < first.index ? next : first,
	)[0];
}
