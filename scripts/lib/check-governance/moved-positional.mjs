/**
 * The review packet's moved-positional listing (scripts/README.md § Scope of
 * each check): a sentence the change moved that carries a position word or a
 * link into its own document — its referent may not have moved with it. It
 * judges nothing. Pure; the inputs are not changed. A whole word has no
 * letter (`\p{L}`), digit (`\p{N}`) or `_` directly before or after it; words
 * match in any case and are counted by `count-words.mjs`; a space inside a
 * listed phrase (`the following`) stands for one or more whitespace
 * characters.
 *
 * - **Sentences** — of each block that is not a heading block (a heading
 *   holds none): its `text` split just after each `.`, `!`, `?`, `;` or `:`
 *   that is followed by whitespace and then an upper-case letter (`\p{Lu}`),
 *   `*`, `_`, a backtick, `"`, `(` or `[`, each piece keeping its offsets in
 *   the block. A piece of fewer than eight words is no sentence (a named
 *   skip). A sentence's **key** is its text normalized
 *   (`normalize-prose.mjs`); its **home** is `<path>#<slug>`, the slug that
 *   of the section at its block's `sectionIndex`, empty when that is null.
 *   The baseline's sentences are read the same way.
 * - **Moved** — a working sentence moved when a baseline sentence has its key
 *   and no baseline sentence with its key has its home. Its **old place** is
 *   the first such baseline sentence, in reading order.
 * - **Listed** — a moved sentence whose span of its block's `codeBlanked`
 *   holds a **position word** — the whole words `above`; `below`; `this` +
 *   whitespace + `section`, `file`, `document`, `table`, `list`, `paragraph`
 *   or `step`; `the following`; `preceding`; `the next` or `the previous` +
 *   whitespace + `section` or `paragraph`; `two`, `three`, `four` or `five` +
 *   whitespace + `paragraphs`, `sections`, `bullets` or `items` — or a
 *   **same-document link**: a link of its block starting inside its span
 *   whose resolution is not `'external'` and whose `resolution.path` is its
 *   document's path. Its **anchor** is the offset of its first position
 *   word, else of its first same-document link's `start`.
 * - **The came-along count** — only when its first position word is `above`
 *   or `below` (its **side**): `n` is the number of blocks of the old place's
 *   document, other than the old place's block, that are not heading blocks,
 *   hold four or more words, lie on that side of the old place's block (a
 *   greater block index for `below`, a smaller for `above`) and have a first
 *   line at least the old place's section's `line` and before its `end` —
 *   `n` is 0 when the old place's block has no section; `k` is how many of them
 *   have a `prose` equal to that of some block of the moved sentence's
 *   working document on the same side of its own block.
 * - **Finding** — advisory, check `moved-positional`, the working document's
 *   path and `line-at.mjs`'s line for the anchor; message `"<excerpt>" moved
 *   from <old place's home>`, then `; <k>/<n> of the blocks <side> it there
 *   came along` with the side in lower case, followed by ` — NONE` when `n`
 *   is above 0 and `k` is 0, when there is a side; then `; same-document link
 *   <target>` for its first same-document link, when it holds one; then ` —
 *   re-read it where it now stands: does each position word and link still
 *   point where it meant?`. The **excerpt** is the 50 characters of the
 *   block's `text` before the anchor and the 70 from it, each whitespace run
 *   read as one space, opened with `…` when it starts after the text's start
 *   and closed with `…` when it ends before the text's end. Findings come in
 *   reading order: documents as given, then blocks, then sentences.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 */

/**
 * @param {OutlinedDocument[]} _docs The working corpus, outlined.
 * @param {OutlinedDocument[]} _baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listMovedPositional(_docs, _baselineDocs) {
	throw new Error('listMovedPositional: not implemented');
}
