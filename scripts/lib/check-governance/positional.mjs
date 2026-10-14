/**
 * The positional check (scripts/README.md § Scope of each check): a "below"
 * or "above" whose referent sits on the other side. Pure; the input is not
 * changed. A whole word has no letter (`\p{L}`), digit (`\p{N}`) or `_`
 * directly before or after it; words match in any case and are counted by
 * `count-words.mjs`.
 *
 * - **Side word** — after a given offset of a block: take the block's
 *   `codeBlanked` from that offset up to its first `.`, `;`, `:`, `!`, `?`,
 *   `(`, `)` or `"` (the **clause**); its first whole word `below` or `above`
 *   is the side word when the clause's text before it holds at most N words.
 * - **Whitespace** is one or more whitespace characters; a side word is
 *   written in lower case wherever a message names it.
 * - **A section link** — a link with a side word after its `end` (N = three)
 *   that resolves to `'section'` in its own document (`resolution.path` is
 *   the document's path) is judged at the link's line: its **subject**
 *   `[<text>](<target>) <side>`, its **referent** `§ <heading text>` of that
 *   section, at the section's `line`.
 * - **A named row** — each `the` + whitespace + a backtick, one or more
 *   characters with no backtick (the **name**), a backtick, whitespace +
 *   `row`, found in the block's `text` (`the` and `row` whole words), whose
 *   `the` lies outside code spans (the block's `codeBlanked` reads `the`
 *   there), with a side word after its `row` (N = six), is judged at
 *   `line-at.mjs`'s line for the `the`: its subject ``the `<name>` row …
 *   <side>``, its referent ``the `<name>` row``, at the first line of each
 *   of the document's `row` blocks whose **first cell** — the text between
 *   the row's first and second `|`, every backtick and `*` removed, trimmed —
 *   equals the name.
 * - **Reported** when no referent line is on the side — `below`: greater
 *   than the judged line; `above`: smaller — with the message `<subject>:
 *   <referent> is <the other side> this line (line <n>, <n>…) — fix: say
 *   "<the other side>", or link the referent instead of placing it`, the
 *   referent lines in order, joined by `, `. A named row with no referent at
 *   all is reported instead with ``<subject>: this document has no table row
 *   whose first cell is `<name>` — fix: <fix>``, the fix ``the `<name>` row
 *   now lives in <path> § <heading text> — link <link> instead of
 *   "<side>"`` for the first document, in order, holding such a row — its
 *   first such row's section (`sectionIndex`; `(top)` when null), the link
 *   `relative-link.mjs` from the judged document's path to that path with
 *   that section's slug (null above the first heading) — or else ``no corpus
 *   document has a `<name>` row now — name where its argument lives, with a
 *   link``.
 * - **Out of reach** (a stated limit, not a skip): a generic "the … below",
 *   and a side word after anything but a section link of its own document or
 *   a named row.
 * - **Finding** — advisory, check `positional`, the judging document's path.
 *   Findings come in reading order: documents as given, then blocks, then by
 *   offset in the block (a link at its `start`, a named row at its `the`).
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkPositional(_docs) {
	throw new Error('checkPositional: not implemented');
}
