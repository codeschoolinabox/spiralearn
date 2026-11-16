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

/**
 * @param {string} _path The file, repository-relative.
 * @param {string} _text Its content, whole.
 * @returns {Flag[]}
 */
export default function findFlags(_path, _text) {
	throw new Error('findFlags: not implemented');
}
