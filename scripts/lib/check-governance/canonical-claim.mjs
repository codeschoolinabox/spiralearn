/**
 * The canonical-claim check (scripts/README.md § Scope of each check): a home
 * claim whose place only forwards. Pure; the input is not changed. Text
 * before a link is read in its block's `codeBlanked`, so a code span reads as
 * spaces; a whole word has no letter (`\p{L}`), digit (`\p{N}`) or `_`
 * directly before or after it; words match in any case; whitespace is one or
 * more whitespace characters, and "any whitespace" allows none.
 *
 * - **The phrases**, each a run of whole words separated by whitespace, its
 *   forms the same phrase: `argued in`; `stated once in` — `stated`, `once`,
 *   an optional `,` directly after `once`, then `in` or `at`; `lives in` —
 *   `lives` or `live`, then `in`; `canonical in`; `source of truth is`.
 * - **A home claim by link** — a link whose preceding text in its block ends
 *   with a phrase, then any whitespace. Its line is the link's; its
 *   **subject** is `<phrase> [<text>](<target>)`, the phrase written in the
 *   first form named above; its **place** is its target section (the section
 *   at `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`).
 * - **A home claim by heading** — in a block's `codeBlanked`, scanning left
 *   to right and resuming after each match: the whole word `argued` or
 *   `stated`, whitespace, `where`, whitespace, `the`, whitespace, a **noun
 *   phrase** — the shortest run of one or more characters holding no `.`, `;`
 *   or `:` — whitespace, `is` or `are`, whitespace, then the whole word
 *   `stated`, `defined`, `given` or `set out` (`set`, whitespace, `out`). Its
 *   line is `line-at.mjs`'s
 *   for the match's start; its subject is the match's offsets of the block's
 *   `text`, each whitespace run read as one space, trimmed, and past 90
 *   characters its first 87 then `…`; its phrase is `argued in` for `argued`
 *   and `stated once in` for `stated`. The noun phrase is read again in
 *   `text`: the text between that `the` and that `is` or `are`, trimmed, then
 *   normalized (`normalize-prose.mjs`) — a code span in it, at its start or
 *   end included, read as its words; its place is
 *   the one section of the corpus, in any document, whose normalized heading
 *   text holds it with no letter or digit (`\p{L}`, `\p{N}`) directly before
 *   or after it.
 * - **Skips** (named, deliberate): a claim by link whose link resolves to a
 *   whole document (`'file'`), or to no section (`'external'`,
 *   `'out-of-corpus'`, `'dead-fragment'` — the links check's); a claim by
 *   heading whose noun phrase names no heading — an empty one names none —
 *   or more than one.
 * - **Reported** when the place is a forwarding stub (`stub-link.mjs`), or
 *   else when the place's **own text** — the blocks whose first line is after
 *   its `line` and before its `ownEnd`, child sections out — holds a link
 *   whose preceding text ends with the same phrase as the claim's, then any
 *   whitespace, and whose target section is not the place itself (the first
 *   such, in reading order). The **fix** is the stub's link, or that link:
 *   its `target` as written when its resolution is `'external'`, else
 *   `relative-link.mjs` from the claiming document's path to its
 *   `resolution.path` with its `resolution.fragment`. No chain of stubs is
 *   followed.
 * - **Finding** — advisory, check `canonical-claim`, the claiming document's
 *   path and the claim's line; message `<subject>: the place it names (<path>
 *   § <heading text>) is a forwarding stub — fix: point at <fix>`, or
 *   `<subject>: the place it names (<path> § <heading text>) forwards it:
 *   "<phrase> [<that link's text>]" — fix: point at <fix>`, the claim's phrase
 *   in its first form and the link's text as written. Findings come in
 *   reading order: documents as given, then blocks, then by offset in the
 *   block (a claim by link at its link's start, a claim by heading at its
 *   match's start).
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkCanonicalClaims(_docs) {
	throw new Error('checkCanonicalClaims: not implemented');
}
