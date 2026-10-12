/**
 * The paragraphs of a parsed document's fence-blanked lines, in order, each
 * flattened across its line wraps — the one paragraph rule the bare-citation
 * finder and the published-command listing read (scripts/README.md
 * § Governance checker, the glossary's **paragraph**). Pure, and part of the
 * Resolve phase.
 *
 * - **Blank** — a line that is empty or holds only spaces and tabs. A code
 *   fence's lines arrive blank, so a fence ends a paragraph.
 * - **Paragraphs** — a run of non-blank lines. A heading line — one the parse
 *   lists among the document's `headings` — stands alone: it ends the
 *   paragraph before it and is a paragraph of its own. An opening line starts
 *   a new paragraph: a list item's first line — after any spaces and tabs, a
 *   `-`, `*` or `+`, or one or more digits and a `.`, followed by a space, a
 *   tab or the line's end — or a table row, a line whose first character
 *   after any spaces and tabs is `|`. So a wrapped line opening with
 *   `**bold**` or `0.2` continues its paragraph. A `>` opens no paragraph by
 *   itself.
 * - **Text** — each of the paragraph's lines with its leading and trailing
 *   spaces and tabs removed, joined by one space: each line break, with the
 *   whitespace around it, reads as one space. Markers stay in it (`- `,
 *   `1. `, `| `, `## `).
 * - **Starts** — for each of its lines, in order, its 1-based line number and
 *   the offset in `text` where that line's text begins: `0` for the first,
 *   and for each later one the offset just after the space that joins it to
 *   the line before. A paragraph's line numbers are consecutive.
 * - **Stated limits** — a `>` quote marker is text, never stripped: a
 *   paragraph wrapped across `> ` lines keeps each later line's `>` in its
 *   `text`, so a cited text that wraps there carries it. A carriage return
 *   is text too: on CRLF lines no line is blank or trimmed of it, and the
 *   parse neither lists a heading nor blanks a fence, so only an opening line
 *   splits a CRLF document's lines, each `\r` kept in `text`.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').Paragraph} Paragraph
 */

/**
 * @param {ParsedDocument} _parsedDocument Its fence-blanked `lines` and its
 *   `headings`.
 * @returns {Paragraph[]}
 */
export default function splitParagraphs(_parsedDocument) {
	throw new Error('splitParagraphs: not implemented');
}
