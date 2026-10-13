/**
 * Each parsed document read for its pointers — its sections, its blocks, each
 * link resolved against the documents given and each quoted span (the
 * glossary's **outlined document**, scripts/README.md § Governance checker).
 * Pure, and part of the Resolve phase; it reads each parsed document's
 * fence-blanked `lines` and `headings`, and its `path`.
 *
 * - **Sections** — one per heading the parse lists, in order: `text` as the
 *   parse gives it; `level` the count of `#` opening its line; `line` its
 *   line; `end` the line of the next heading whose level is the same or
 *   lower in number, else one past the last line (`lines.length + 1`);
 *   `ownEnd` the line of the next heading of any level, else the same; `slug`
 *   the one `slugger.mjs` gives it among all the document's headings, in
 *   order, repeats counted.
 * - **Blocks** — the paragraphs `split-paragraphs.mjs` gives for the document
 *   with each line's leading `>` run blanked first: at a line's start, any
 *   spaces and tabs, then one or more `>` each followed by at most one space
 *   or tab, become spaces, one per character (so a lone `>` line is blank and
 *   ends a paragraph, and a quoted line's text reads as prose). `text` and
 *   `starts` are the paragraph's.
 * - **Kind** — `'heading'` when the block's first line is one of the parse's
 *   heading lines; else `'row'` when its `text` opens with `|`; else
 *   `'item'` when its `text` opens with `-`, `*` or `+`, or one or more digits
 *   and a `.`, followed by a space, a tab or the text's end; else `'para'`.
 * - **codeBlanked** — `text` with each line's code spans blanked: each
 *   line's segment of `text` — from its start to the space that joins the
 *   next line, or to the end — passed through `blank-code-spans.mjs` on its
 *   own, the joining spaces kept. So a backtick pair split across two lines
 *   is no span.
 * - **Links** — scanning `codeBlanked` left to right, each `[`, then no `]`,
 *   then `](`, then no `)`, then `)`, the scan resuming after that `)`; its
 *   `text` and `target` are the slices of `text` at those positions (so they
 *   keep any code span), `start` the `[`'s offset, `end` just past the `)`,
 *   `line` the line holding the `[` (`line-at.mjs`). A link may wrap across
 *   lines.
 * - **Quoted spans** — scanning `codeBlanked` left to right, each `"`, then
 *   no `"`, then `"`, the scan resuming after that closing `"`; `text` the
 *   slice of `text` between the marks, `start`, `end` and `line` as for
 *   links; `words` its `count-words.mjs` count;
 *   `fragments` its `text` split at each `…` and each `...`, each piece
 *   normalized (`normalize-prose.mjs`) with every `.`, `,`, `;`, `:`, `!`,
 *   `?`, `—`, `–`, `-` and space at either end removed, empty pieces
 *   dropped.
 * - **prose** — `normalizeProse(text)`; **unquotedProse** —
 *   `normalizeProse` of `text` with each quoted span, its marks included,
 *   replaced by spaces.
 * - **sectionIndex** — of a block, the index of the last section, in order,
 *   whose `line` is at most the block's first line and whose `end` is past
 *   it (the innermost holding it; a heading block's own section); null above
 *   the first heading.
 * - **Section prose** — `prose` the texts of the blocks whose first line is
 *   at least the section's `line` and before its `end`, joined by one space,
 *   then normalized; `ownProse` the same before `ownEnd`. Both include the
 *   heading's own block.
 * - **Resolution** — of each link, against the documents given, never the
 *   file system:
 *   1. `'external'` when its target opens with a scheme (letters, digits,
 *      `+`, `.` or `-` after a first letter, then `:`), opens with `/`, or
 *      holds a space — `path`, `fragment` and `sectionIndex` null.
 *   2. Otherwise the target splits at its first `#`: `fragment` the rest,
 *      possibly empty, or null with no `#`; `path` the part before it
 *      resolved by `resolve-from.mjs` from the document's path (which drops a
 *      trailing `/`), or the document's own path when that part is empty.
 *   3. `'out-of-corpus'` when no document given has that path; else
 *      `'file'` when `fragment` is null; else `'section'` when one of that
 *      document's section slugs equals it, `sectionIndex` the first such
 *      section in order (counted repeats can make two slugs equal); else
 *      `'dead-fragment'`. `sectionIndex` is null but at `'section'`.
 * - **Order** — documents as given; blocks, links and quoted spans in reading
 *   order. The input is not changed.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 */

/**
 * @param {ParsedDocument[]} _parsedDocs The whole corpus, parsed.
 * @returns {OutlinedDocument[]}
 */
export default function outlineDocuments(_parsedDocs) {
	throw new Error('outlineDocuments: not implemented');
}
