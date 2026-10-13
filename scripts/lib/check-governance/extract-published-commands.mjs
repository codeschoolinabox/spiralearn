import splitParagraphs from './split-paragraphs.mjs';

/**
 * The published-command listing (scripts/README.md § Recognition rules —
 * published commands): each command a changed line publishes in a code span.
 * Pure, and part of the Resolve phase. A published command is a shape, not a
 * claim: a code span of two or more words (split on whitespace) whose first
 * word is `git`, `grep`, `rg`, `npm`, `npx`, `node`, `wc`, `sort`, `head`,
 * `tail`, `uniq`, `find`, `ls`, `sed`, `awk`, `cat` or `env`. Listing more
 * than a claim needs is the safe direction: the checker runs none of them, and
 * the author runs by hand only each one that is the evidence for a claim and
 * read-only.
 *
 * - **Spans across wraps** — code spans are read in each paragraph
 *   `splitParagraphs` (`./split-paragraphs.mjs`, whose JSDoc holds the rule)
 *   gives, flattened across its line wraps, so a span may open on one line and
 *   close on the next; each line break inside it reads, in its `text`, as the
 *   one space that joins the paragraph's lines. A run of backticks closes at
 *   the next run of the same length; the double-backtick form's text is
 *   trimmed.
 * - **Stated limit** — a backslash before a backtick escapes nothing here: a
 *   `` \` `` reads as a backtick, so it can pair as a span's edge, and a span
 *   after it can be missed.
 * - **Changed** — a span counts when any line it spans is one `changedLines`
 *   lists for its document; its `line` is the line holding its opening
 *   backtick. A code fence's lines arrive blank, so its commands are never
 *   candidates.
 * - A one-word span (`npm`) and a span opening with any other word are not
 *   candidates.
 *
 * Commands come in document order, then by the position of their opening
 * backtick.
 *
 * @typedef {import('./types.mjs').ParsedDocument} ParsedDocument
 * @typedef {import('./types.mjs').ChangedLines} ChangedLines
 * @typedef {import('./types.mjs').PublishedCommand} PublishedCommand
 * @typedef {import('./types.mjs').Paragraph} Paragraph
 *
 * @typedef {object} CodeSpan
 * @property {number} line The line holding its opening backtick.
 * @property {number} lastLine The line holding its closing backtick.
 * @property {string} text
 */

/**
 * @param {ParsedDocument[]} parsedDocs
 * @param {ChangedLines} changedLines
 * @returns {PublishedCommand[]}
 */
export default function extractPublishedCommands(parsedDocs, changedLines) {
	return parsedDocs.flatMap(function listDocumentCommands(parsedDoc) {
		// A path the change does not touch is absent from `changedLines`.
		const changed = changedLines[parsedDoc.path] ?? [];
		return splitParagraphs(parsedDoc)
			.flatMap(findCodeSpans)
			.filter((span) => isCommand(span.text))
			.filter((span) => isChanged(span, changed))
			.map((span) => ({
				path: parsedDoc.path,
				line: span.line,
				text: span.text,
			}));
	});
}

const COMMAND_WORDS = [
	'git',
	'grep',
	'rg',
	'npm',
	'npx',
	'node',
	'wc',
	'sort',
	'head',
	'tail',
	'uniq',
	'find',
	'ls',
	'sed',
	'awk',
	'cat',
	'env',
];

/**
 * A paragraph's code spans, left to right. A backtick run opens a span that
 * closes at the next run of the same length; a run with no such closer is
 * literal text, and the scan goes on from the run after it.
 *
 * @param {Paragraph} paragraph
 * @returns {CodeSpan[]}
 */
function findCodeSpans({ text, starts }) {
	const runs = [...text.matchAll(/`+/g)];

	/** @type {CodeSpan[]} */
	const spans = [];
	let openingIndex = 0;
	while (openingIndex < runs.length) {
		const opening = runs[openingIndex];
		const closingIndex = findClosingRun(runs, openingIndex);
		if (closingIndex === -1) {
			openingIndex += 1;
			continue;
		}

		const closing = runs[closingIndex];
		const content = text.slice(
			opening.index + opening[0].length,
			closing.index,
		);
		spans.push({
			line: lineAt(starts, opening.index),
			lastLine: lineAt(starts, closing.index),
			text: opening[0] === '``' ? content.trim() : content,
		});
		openingIndex = closingIndex + 1;
	}

	return spans;
}

/**
 * @param {RegExpExecArray[]} runs A paragraph's backtick runs, in order.
 * @param {number} openingIndex
 * @returns {number} The index of the next run as long as the opening one, or
 *   `-1` when there is none.
 */
function findClosingRun(runs, openingIndex) {
	const opening = runs[openingIndex][0];
	return runs.findIndex(
		(run, index) => index > openingIndex && run[0] === opening,
	);
}

/**
 * The line whose text holds the given offset of the paragraph's text: the
 * last line starting at or before it.
 *
 * @param {Paragraph['starts']} starts
 * @param {number} offset
 * @returns {number}
 */
function lineAt(starts, offset) {
	const linesStartedBefore = starts.filter((start) => start.offset <= offset);
	return linesStartedBefore[linesStartedBefore.length - 1].line;
}

/**
 * @param {string} text
 * @returns {boolean}
 */
function isCommand(text) {
	const words = text.trim().split(/\s+/);
	return words.length >= 2 && COMMAND_WORDS.includes(words[0]);
}

/**
 * @param {CodeSpan} span
 * @param {number[]} changed
 * @returns {boolean}
 */
function isChanged(span, changed) {
	return changed.some((line) => line >= span.line && line <= span.lastLine);
}
