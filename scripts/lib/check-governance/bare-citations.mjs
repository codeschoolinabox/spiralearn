/**
 * The bare-citations check (scripts/README.md § Scope of each check): every
 * citation `findBareCitations` found on a changed line names a heading of the
 * file it cites.
 *
 * - **Names** — each heading of the cited file is first cut where a cited
 *   text would end: at its first `]`, `,`, `;`, `:`, `(`, `)`, `.` not between
 *   two digits, or `§`, and trimmed ("Phase 1: TDD Implementation" → "Phase
 *   1", "0.2. The twin — …" → "0.2", "4. Hand the swap…" → "4"); a heading cut
 *   to nothing names nothing. Then, in the cut heading and the cited text
 *   alike, backticks, `*` and `_` are stripped and each run of whitespace
 *   reads as one space, and the heading names the cited text when either
 *   starts with the other at a word boundary: the longer one's next character
 *   is not a letter or a digit (or they are equal). So "Phase 1 with its AR-3"
 *   is named by "Phase 1: TDD Implementation", "Governance rationale ›
 *   phase-0" by "Governance rationale", "Phase" not by "Phases", and "Phase 1"
 *   not by "Phase 10". Case counts.
 * - **Error** — `citedBy` is `'reference'` and the cited file is a corpus
 *   document (one of the parsed documents) — the citing file named
 *   explicitly included — and none of its headings names the cited text.
 * - **Advisory** — the cited file is undetermined (`citedPath` null); or it is
 *   the fallback (`citedBy: 'fallback'`), the sentence having named no file,
 *   and none of the citing file's headings names the cited text; or it is not
 *   a corpus document, so its headings are not read.
 *
 * Each finding carries the check `bare-citations`, the citation's path and
 * line, and a message naming the cited text, the cited file where there is
 * one, and what the author checks by hand. Findings keep the citations'
 * order; a citation whose heading exists raises none.
 *
 * @typedef {import('./types.mjs').BareCitation} BareCitation
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {BareCitation[]} _citations
 * @param {ParsedDocument[]} _parsedDocs The whole corpus, parsed.
 * @returns {Finding[]}
 */
export default function checkBareCitations(_citations, _parsedDocs) {
	throw new Error('checkBareCitations: not implemented');
}
