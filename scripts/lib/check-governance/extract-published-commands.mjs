/**
 * The published-command listing (scripts/README.md § Recognition rules —
 * published commands): each command a changed line publishes in a code span,
 * read by the runnable grammar. Pure, and part of the Resolve phase. A
 * published command is a shape, not a claim: a code span of two or more words
 * (split on whitespace) whose first word is `git`, `grep`, `rg`, `npm`, `npx`,
 * `node`, `wc`, `sort`, `head`, `tail`, `uniq`, `find`, `ls`, `sed`, `awk`,
 * `cat` or `env`. Listing more than is run is the safe direction: what the
 * grammar refuses is listed as not run.
 *
 * - **Spans across wraps** — code spans are read in each paragraph of the
 *   fence-blanked lines flattened across its line wraps (paragraphs as the
 *   bare-citation finder reads them: a run of non-blank lines, a heading line
 *   alone, a list item or a table row opening a new one), so a span may open
 *   on one line and close on the next; each line break inside it, with the
 *   whitespace around it, reads as one space in its `text`. Spans pair as
 *   CommonMark pairs them: a run of backticks closes at the next run of the
 *   same length; the double-backtick form's text is trimmed.
 * - **Changed** — a span counts when any line it spans is one `changedLines`
 *   lists for its document; its `line` is the line holding its opening
 *   backtick. A code fence's lines arrive blank, so its commands are never
 *   candidates.
 * - A one-word span (`npm`) and a span opening with any other word are not
 *   candidates.
 * - `parsed` is `parseCommand`'s result for the span's text
 *   (`./parse-command.mjs`, the one import the implementation adds).
 *
 * Commands come in document order, then by the position of their opening
 * backtick.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').ChangedLines} ChangedLines
 * @typedef {import('./types.mjs').PublishedCommand} PublishedCommand
 */

/**
 * @param {ParsedDocument[]} _parsedDocs
 * @param {ChangedLines} _changedLines
 * @returns {PublishedCommand[]}
 */
export default function extractPublishedCommands(_parsedDocs, _changedLines) {
	throw new Error('extractPublishedCommands: not implemented');
}
