/**
 * The prose lint's Existing and Added phases share this step (scripts/DOCS.md
 * § Prose lint): a Markdown text into its sentences, in order. Pure: it reads
 * its argument and changes nothing. The exact rule, which scripts/README.md
 * § Prose lint's glossary points at:
 *
 * **Lines.** The text splits at `\n`; a `\r` ending a line is dropped. Line
 * numbers count from 1.
 *
 * **What holds no passage.** Each of these ends the passage before it and
 * adds nothing:
 *
 * - frontmatter: where line 1 is exactly `---`, every line through the next
 *   line that is exactly `---` (through the end where none is);
 * - a code fence: a line whose text, after leading spaces and any blockquote
 *   markers, opens with three or more backticks or tildes, every line after
 *   it, and the line that closes it (one whose text after leading spaces and
 *   any blockquote markers opens with at least as many of the same character);
 *   an unclosed fence runs to the end;
 * - an HTML comment: a line whose text after leading spaces opens `<!--`,
 *   through the line holding `-->`;
 * - after any blockquote markers are dropped (below): a blank line; a heading
 *   (one to six `#`, then a space or the line's end); a table row (opening
 *   `|`); a line opening `:::`; a thematic break (three or more `-`, `*` or `_`, with
 *   only spaces between them).
 *
 * **Passages.** A line's leading blockquote markers — `>`s, each with one
 * optional space after it, and spaces before them — are dropped first. A line
 * that then opens with a list marker — spaces, then `-`, `*` or `+`, or digits
 * and `.` or `)`, then at least one space — starts a new passage, its marker
 * and that space dropped. Any other line continues the passage before it, or
 * starts one. A passage's lines are trimmed and joined with one space.
 *
 * **Code spans.** A run of n backticks opens a code span that the next run of
 * exactly n backticks in the passage closes; with no such run, the backticks
 * are plain text. Nothing below changes a code span's text.
 *
 * **Markers dropped**, outside code spans: an inline link `[text](target)` —
 * the target holding no space, a `"title"` after a space allowed — becomes
 * `text`; every `*`; every `_` that is not between two letters or digits.
 * Then every whitespace run becomes one space.
 *
 * **Sentence ends.** A sentence ends at `.`, `?` or `!`, with any of `)`,
 * `]`, `"`, `'`, `”`, `’` right after it kept in the sentence, where a space
 * follows and then a capital `A`–`Z`, a backtick, `(`, `[`, `"`, `'`, `“` or
 * `‘`. It does not end there inside a code span; after `e.g.`, `i.e.`, `vs.`
 * or `cf.` (each opening the text or after a space or `(`); or at a `.` ending
 * a run of digits and dots that follows `§` and one space. The passage's end
 * ends the last sentence. Each sentence is trimmed; an empty one is dropped.
 *
 * **Each sentence** carries its `text` as above; its `line`, the line holding
 * its first character; and its `words`: its text split at spaces outside code
 * spans, each part that holds a code span or a letter or digit (`\p{L}`,
 * `\p{N}`) kept whole, in order.
 *
 * @typedef {import('./types.mjs').Sentence} Sentence
 */

/**
 * @param {string} _text A Markdown file's text, whole.
 * @returns {Sentence[]}
 */
export default function extractSentences(_text) {
	throw new Error('extractSentences: not implemented');
}
