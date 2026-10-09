/**
 * The not-yet-ruled listing (scripts/README.md § Scope of each check): in
 * `HUMANS.md` — the root file, no other — each `Not yet ruled` mark on a
 * changed line is listed, so the author checks by hand that every reading of
 * their own drafting sits after one. It judges nothing.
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
 * @param {ParsedDocument[]} _parsedDocs
 * @param {ChangedLines} _changedLines
 * @returns {Finding[]}
 */
export default function checkNotYetRuled(_parsedDocs, _changedLines) {
	throw new Error('checkNotYetRuled: not implemented');
}
