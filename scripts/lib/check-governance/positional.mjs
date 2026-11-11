import countWords from './count-words.mjs';
import lineAt from './line-at.mjs';
import relativeLink from './relative-link.mjs';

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
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkPositional(docs) {
	return docs.flatMap((doc) =>
		doc.blocks.flatMap((block) => judgeBlock(doc, block, docs)),
	);
}

const LINK_GAP_WORDS = 3;

const ROW_GAP_WORDS = 6;

const CLAUSE_END = /[.;:!?()"]/;

// WHY lookarounds rather than `\b`: `\b` reads only ASCII letters, digits and
// `_` as word characters, so it would find "below" whole in "ébelow".
const SIDE_WORD = /(?<![\p{L}\p{N}_])(?:below|above)(?![\p{L}\p{N}_])/iu;

const NAMED_ROW = /(?<![\p{L}\p{N}_])the\s+`([^`]+)`\s+row(?![\p{L}\p{N}_])/giu;

const FIRST_CELL_MARKERS = /[`*]/g;

/**
 * @param {OutlinedDocument} doc The judging document.
 * @param {Block} block One of its blocks.
 * @param {OutlinedDocument[]} docs The whole corpus, where a moved row is
 *   looked for.
 * @returns {Finding[]} The block's findings, by offset.
 */
function judgeBlock(doc, block, docs) {
	const placed = [
		...block.links.flatMap((link) => judgeSectionLink(doc, block, link)),
		...[...block.text.matchAll(NAMED_ROW)].flatMap((match) =>
			judgeNamedRow(doc, block, match, docs),
		),
	];
	return placed
		.sort((first, second) => first.offset - second.offset)
		.map((judged) => judged.finding);
}

/**
 * @param {OutlinedDocument} doc
 * @param {Block} block
 * @param {BlockLink} link
 * @returns {{ offset: number, finding: Finding }[]} One finding at the
 *   link's `start`, or none.
 */
function judgeSectionLink(doc, block, link) {
	const { status, path, sectionIndex } = link.resolution;
	if (status !== 'section' || path !== doc.path) return [];

	const side = findSideWord(block.codeBlanked, link.end, LINK_GAP_WORDS);
	if (side === null) return [];

	const section = doc.sections[/** @type {number} */ (sectionIndex)];
	const message = judgeSide({
		side,
		line: link.line,
		referentLines: [section.line],
		subject: `[${link.text}](${link.target}) ${side}`,
		referent: `§ ${section.text}`,
	});
	if (message === null) return [];
	return [
		{ offset: link.start, finding: createFinding(doc, link.line, message) },
	];
}

/**
 * @param {OutlinedDocument} doc
 * @param {Block} block
 * @param {RegExpExecArray} match A `NAMED_ROW` match in the block's `text`.
 * @param {OutlinedDocument[]} docs
 * @returns {{ offset: number, finding: Finding }[]} One finding at the
 *   row's `the`, or none.
 */
function judgeNamedRow(doc, block, match, docs) {
	const theOffset = match.index;
	const theAsRead = block.codeBlanked.slice(theOffset, theOffset + 3);
	if (theAsRead.toLowerCase() !== 'the') return [];

	const rowEnd = theOffset + match[0].length;
	const side = findSideWord(block.codeBlanked, rowEnd, ROW_GAP_WORDS);
	if (side === null) return [];

	const name = match[1];
	const line = lineAt(block.starts, theOffset);
	const subject = `the \`${name}\` row … ${side}`;
	const referentLines = doc.blocks
		.filter((candidate) => isRowNamed(candidate, name))
		.map((row) => row.starts[0].line);
	const message =
		referentLines.length === 0
			? `${subject}: this document has no table row whose first cell is \`${name}\` — fix: ${suggestRowHome(docs, doc.path, name, side)}`
			: judgeSide({
					side,
					line,
					referentLines,
					subject,
					referent: `the \`${name}\` row`,
				});
	if (message === null) return [];
	return [{ offset: theOffset, finding: createFinding(doc, line, message) }];
}

/**
 * @param {string} codeBlanked A block's `codeBlanked`.
 * @param {number} offset Where the clause opens.
 * @param {number} maxWords The words the clause may hold before the side
 *   word.
 * @returns {string | null} The side word, in lower case, or null.
 */
function findSideWord(codeBlanked, offset, maxWords) {
	// The clause runs up to the first terminator, or to the end when there is
	// none: either way, the first piece of a split at every terminator.
	const clause = codeBlanked.slice(offset).split(CLAUSE_END)[0];
	const match = SIDE_WORD.exec(clause);
	if (match === null) return null;
	if (countWords(clause.slice(0, match.index)) > maxWords) return null;
	return match[0].toLowerCase();
}

/**
 * @param {{ side: string, line: number, referentLines: number[], subject: string, referent: string }} judged
 *   `line` the judged line; `referentLines` in order.
 * @returns {string | null} The message when no referent line is on the
 *   side, else null.
 */
function judgeSide({ side, line, referentLines, subject, referent }) {
	const isAnyOnSide = referentLines.some((referentLine) =>
		side === 'below' ? referentLine > line : referentLine < line,
	);
	if (isAnyOnSide) return null;

	const otherSide = side === 'below' ? 'above' : 'below';
	return `${subject}: ${referent} is ${otherSide} this line (line ${referentLines.join(', ')}) — fix: say "${otherSide}", or link the referent instead of placing it`;
}

/**
 * The fix for a named row the judging document no longer holds: the first
 * document, in order, holding a row of that name.
 *
 * @param {OutlinedDocument[]} docs
 * @param {string} fromPath The judging document's path.
 * @param {string} name
 * @param {string} side The side word the text said.
 * @returns {string}
 */
function suggestRowHome(docs, fromPath, name, side) {
	const homes = docs.flatMap((doc) =>
		doc.blocks
			.filter((block) => isRowNamed(block, name))
			.map((row) => ({ doc, row })),
	);
	if (homes.length === 0) {
		return `no corpus document has a \`${name}\` row now — name where its argument lives, with a link`;
	}

	const { doc, row } = homes[0];
	const section =
		row.sectionIndex === null ? null : doc.sections[row.sectionIndex];
	const heading = section === null ? '(top)' : section.text;
	const link = relativeLink(
		fromPath,
		doc.path,
		section === null ? null : section.slug,
	);
	return `the \`${name}\` row now lives in ${doc.path} § ${heading} — link ${link} instead of "${side}"`;
}

/**
 * WHY `split('|')[1]`: a row block's text opens with `|`, so the piece after
 * the first `|` is its first cell.
 *
 * @param {Block} block
 * @param {string} name
 * @returns {boolean}
 */
function isRowNamed(block, name) {
	if (block.kind !== 'row') return false;
	const firstCell = block.text.split('|')[1];
	return firstCell.replace(FIRST_CELL_MARKERS, '').trim() === name;
}

/**
 * @param {OutlinedDocument} doc The judging document.
 * @param {number} line
 * @param {string} message
 * @returns {Finding}
 */
function createFinding(doc, line, message) {
	return {
		path: doc.path,
		line,
		check: 'positional',
		severity: 'advisory',
		message,
	};
}
