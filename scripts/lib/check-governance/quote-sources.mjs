/**
 * The quote-source and quote-orphaned checks (scripts/README.md § Scope of
 * each check): a quote beside a link that its cited section no longer says,
 * and a quote whose unquoted source the change removed from the corpus. Pure;
 * the inputs are not changed.
 *
 * - **Quote** — a quoted span of four or more words (its `words`).
 * - **Its link** — of its block's links that do not overlap it (a link ending
 *   at or before the quote's `start`, or starting at or after its `end`) and
 *   are joined to it by a tight gap, the one with the fewest characters
 *   between them; the first in reading order on a tie; none when no link is.
 *   The **gap** is the block's `codeBlanked` between the two. It is **tight**
 *   when — each `’` read as `'`, and each `(`, `)`, `[`, `]`, `:`, `,`, `—`
 *   and `–` as a space, then split at whitespace — it has at most three
 *   words (a piece of punctuation alone is a word too), none counting as a
 *   gap of no words, each, in any case, a
 *   **connecting word**: `'s`, `says`, `reads`, `states`, `calls`, `puts`,
 *   `in`, `from`, `per`, `see`, `as`, `its`, `the`, `wording`, `phrase`,
 *   `sentence`, `words`. So a gap holding a `"` or a sentence's end is never
 *   tight: no connecting word holds one.
 * - **quote-source** — a quote whose link resolves to `'section'` or
 *   `'file'` is judged. Its **cited place** is the section at the link's
 *   `resolution.sectionIndex`, or the whole document for `'file'`, in the
 *   document whose path is `resolution.path`. Its **haystack** is the texts
 *   of the cited place's blocks — those whose first line is at least the
 *   section's `line` and before its `end`, child sections included; every
 *   block for a whole document — the quoting block left out, joined by one
 *   space, then normalized (`normalize-prose.mjs`). The quote is reported
 *   when its `fragments` do not all occur in the haystack in order, each
 *   searched from just past the previous one's occurrence.
 * - **Skips** (named, deliberate): a link resolving to `'external'`,
 *   `'out-of-corpus'` or `'dead-fragment'` (the links check's); a
 *   **self-citation** — the cited document is the quote's own, and either the
 *   link names a whole document or the quote's line is at least the cited
 *   section's `line` and before its `end`. Out of reach, a stated limit: a
 *   quote joined to no link by connecting words is not judged by
 *   quote-source.
 * - **The fix** of a quote-source finding, the first that applies: (1) the
 *   first block of the working corpus, in reading order, other than the
 *   quoting block, whose `unquotedProse` holds the fragments in order — `the
 *   phrase now lives in <path> § <heading text> — cite <link>`, the heading
 *   that of the section at its `sectionIndex` (`(top)` when null) and the
 *   link `relative-link.mjs` from the quoting document's path to its path
 *   with that section's slug (null above the first heading); (2) of the
 *   haystack's sentences — the haystack split at each whitespace run that
 *   follows a `.`, `!`, `?`, `;` or `:` — the one holding the most of the
 *   quote's distinct word trigrams (the fragments joined by one space, split
 *   at each space; each three consecutive words is a trigram, a sentence's
 *   alike; a trigram repeated counts once), the first on a tie, when it holds
 *   at least one — `re-quote the cited
 *   section's current wording, closest: "<sentence>"`; (3) `reword the quote,
 *   or restore its source`.
 * - **quote-orphaned** — a quote that raised no quote-source finding (one
 *   finding per quote, quote-source's first), reported when a **lost baseline
 *   block** — a block of the baseline whose `unquotedProse` no working block
 *   has — holds its fragments in order, and no working block's
 *   `unquotedProse` does. So a working corpus equal to its baseline raises
 *   none.
 * - **Findings** — at the quote's line, in the quoting document; quote-source
 *   an error, its message `quote "<quote>" no longer appears in <cited place>
 *   — fix: <fix>`; quote-orphaned advisory, its message `quote "<quote>" lost
 *   its source: at HEAD it stood unquoted in <path> § <heading text>, and
 *   nothing in the working corpus says it now — fix: re-quote the source's
 *   new wording, or restore the source`, naming the
 *   first lost baseline block that holds it and its section as the fix names
 *   one. A cited place reads `<path> § <heading text>`, or `<path>` for a
 *   whole document. A quote or a sentence in a message is its text with each
 *   whitespace run read as one space, trimmed, and past 90 characters its
 *   first 87 then `…`. Findings come in reading order: documents as given,
 *   then blocks, then quotes.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function checkQuoteSources(_docs, _baselineDocs) {
	throw new Error('checkQuoteSources: not implemented');
}
