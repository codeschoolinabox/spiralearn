/**
 * The bare-citation finder (scripts/README.md § Recognition rules — bare
 * citations): each `§ <cited text>` a changed line writes in prose, with the
 * file it cites. Pure, and part of the Resolve phase: it judges nothing —
 * `checkBareCitations` does — and reads only the fence-blanked lines, so a
 * code fence's lines hold no citation.
 *
 * - **Paragraphs** — as `splitParagraphs` (`./split-paragraphs.mjs`) gives
 *   them: a run of non-blank lines; a heading line stands alone, and a list
 *   item's first line (`-`, `*`, `+`, or digits and `.`, after any
 *   indentation) or a table row (a line opening with `|`, after any
 *   indentation) opens a new one. Within a paragraph each line break, with the
 *   whitespace around it, reads as one space.
 * - **Candidates** — a `§` followed by a space, on a line `changedLines`
 *   lists for its document. A `§` inside a code span, inside a link (its text
 *   or its target), or inside double quotes (straight `"…"` or curly `“…”`,
 *   counted within the paragraph) is skipped.
 * - **The cited text** — the text after the `§` and its space, flattened
 *   across wraps, ending at the first `]`, `,`, `;`, `:`, `(`, `)`, a `.` not
 *   between two digits (so `§ 0.2` keeps `0.2`), the next `§`, or the
 *   paragraph's end; trimmed. A cited text of one capital letter (`§ X`, an
 *   illustration) and an empty one are skipped. A `›` is not a terminator:
 *   `§ Governance rationale › phase-0` keeps it, and the judge matches it by
 *   its first heading.
 * - **The sentence** — the paragraph's text from its start, or from just after
 *   the last `.`, `?` or `!` followed by whitespace, up to the `§`. Links in
 *   it — text and target — are not read.
 * - **File references** — in that sentence, resolved against the corpus (the
 *   parsed documents' paths):
 *   1. a `*.md` token, bare or as a code span's whole text, its characters
 *      letters, digits, `@ . / - _`, a `'s` after it allowed (`DEV.md's`) —
 *      resolved from the citing file's folder (`./` and `../` included), then
 *      from the repository root; when neither is a corpus path, it cites the
 *      token resolved from the citing file's folder if it opens with `./` or
 *      `../`, and the token as written otherwise (a file outside the corpus);
 *   2. one of the words `README`, `DOCS`, `DEV`, `HUMANS`, `AGENTS`, `CLAUDE`,
 *      standing alone (not inside a longer word or path) DIRECTLY before the
 *      `§` — a `'s` after it allowed — read as that name with `.md` and
 *      resolved the same way; anywhere else in the sentence it is no
 *      reference. Preceded by `the` and another word ("the package README's
 *      § X"), it names some other README: the file is undetermined;
 *   3. a skill name: a code span `` `x` `` where `.claude/skills/x/SKILL.md`
 *      is a corpus path, alone or in "the `x` skill" (`skill's` allowed) —
 *      that skill file.
 * - **Possessives** — a word ending in `'s` or `s'` (`’` reads as `'`), or the
 *   word `its` in any case, that is not part of a file reference.
 * - **The cited file** — read back from the `§`: the nearest file reference
 *   cites its file (`citedBy: 'reference'`), unless a possessive sits nearer
 *   the `§` than it, which leaves the file undetermined (`citedPath: null`,
 *   `citedBy: 'reference'`): "the AGENTS files' § X" and "the same skill's
 *   section … § X" are undetermined, "the `x` skill's § X" cites the skill.
 *   With neither in the sentence, the citing file stands in
 *   (`citedBy: 'fallback'`).
 *
 * Citations come in document order, then line order, then left to right.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').ChangedLines} ChangedLines
 * @typedef {import('./types.mjs').BareCitation} BareCitation
 */

/**
 * @param {ParsedDocument[]} _parsedDocs The whole corpus, parsed.
 * @param {ChangedLines} _changedLines
 * @returns {BareCitation[]}
 */
export default function findBareCitations(_parsedDocs, _changedLines) {
	throw new Error('findBareCitations: not implemented');
}
