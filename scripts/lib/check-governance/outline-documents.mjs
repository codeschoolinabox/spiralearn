import blankCodeSpans from './blank-code-spans.mjs';
import countWords from './count-words.mjs';
import lineAt from './line-at.mjs';
import normalizeProse from './normalize-prose.mjs';
import resolveFrom from './resolve-from.mjs';
import slugify from './slugger.mjs';
import splitParagraphs from './split-paragraphs.mjs';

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
 * @typedef {import('./types.mjs').Section} Section
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 * @typedef {import('./types.mjs').LinkResolution} LinkResolution
 * @typedef {import('./types.mjs').QuotedSpan} QuotedSpan
 * @typedef {import('./types.mjs').Paragraph} Paragraph
 *
 * @typedef {Omit<Section, 'prose' | 'ownProse'>} SectionBounds A section
 *   before its prose is read from the blocks.
 * @typedef {Omit<BlockLink, 'resolution'>} LinkSlice A link before it is
 *   resolved.
 * @typedef {Map<string, string[]>} SlugsByPath Each given document's section
 *   slugs, in order, by its path.
 */

/**
 * @param {ParsedDocument[]} parsedDocs The whole corpus, parsed.
 * @returns {OutlinedDocument[]}
 */
export default function outlineDocuments(parsedDocs) {
	// 1. Every document's sections first: a link resolves against the slugs of
	//    any document given, its own included.
	const boundsByDocument = parsedDocs.map(boundSections);
	/** @type {SlugsByPath} */
	const slugsByPath = new Map(
		parsedDocs.map((parsedDoc, index) => [
			parsedDoc.path,
			boundsByDocument[index].map((bounds) => bounds.slug),
		]),
	);

	// 2. Then each document's blocks, and its sections' prose read from them.
	return parsedDocs.map(function outlineDocument(parsedDoc, index) {
		const blocks = outlineBlocks(
			parsedDoc,
			boundsByDocument[index],
			slugsByPath,
		);
		const sections = boundsByDocument[index].map((bounds) =>
			addSectionProse(bounds, blocks),
		);
		return { path: parsedDoc.path, sections, blocks };
	});
}

const QUOTE_MARKERS = /^[ \t]*(?:>[ \t]?)+/;

const LIST_ITEM = /^(?:[-*+]|\d+\.)(?:[ \t]|$)/;

const LINK = /\[([^\]]*)\]\(([^)]*)\)/g;

const QUOTED_SPAN = /"[^"]*"/g;

const ELLIPSIS = /…|\.\.\./;

const FRAGMENT_EDGE_MARKS = /^[ .,;:!?—–-]+|[ .,;:!?—–-]+$/g;

const SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/;

/**
 * @param {ParsedDocument} parsedDoc
 * @returns {SectionBounds[]} One per heading the parse lists, in order.
 */
function boundSections({ lines, headings }) {
	const slugs = slugify(headings.map((heading) => heading.text));
	const levels = headings.map((heading) =>
		countOpeningHashes(lines[heading.line - 1]),
	);
	const pastLastLine = lines.length + 1;

	return headings.map(function boundSection(heading, index) {
		const laterHeadings = headings.slice(index + 1);
		const closingIndex = levels
			.slice(index + 1)
			.findIndex((level) => level <= levels[index]);
		const nextHeading = headings[index + 1];
		return {
			text: heading.text,
			level: levels[index],
			line: heading.line,
			end:
				closingIndex === -1 ? pastLastLine : laterHeadings[closingIndex].line,
			ownEnd: nextHeading === undefined ? pastLastLine : nextHeading.line,
			slug: slugs[index],
		};
	});
}

/**
 * WHY the first non-`#` index: a heading line the parse lists opens with one
 * to six `#` and then whitespace, so it is their count.
 *
 * @param {string} headingLine
 * @returns {number}
 */
function countOpeningHashes(headingLine) {
	return headingLine.search(/[^#]/);
}

/**
 * @param {ParsedDocument} parsedDoc
 * @param {SectionBounds[]} sections The document's own.
 * @param {SlugsByPath} slugsByPath
 * @returns {Block[]}
 */
function outlineBlocks(parsedDoc, sections, slugsByPath) {
	const headingLines = new Set(
		parsedDoc.headings.map((heading) => heading.line),
	);
	const quoteBlankedDoc = {
		...parsedDoc,
		lines: parsedDoc.lines.map(blankQuoteMarkers),
	};

	return splitParagraphs(quoteBlankedDoc).map(function outlineBlock(paragraph) {
		const { text, starts } = paragraph;
		const codeBlanked = blankCodeSpansByLine(paragraph);
		const quotedSpans = findQuotedSpans(paragraph, codeBlanked);
		const links = findLinks(paragraph, codeBlanked).map((link) =>
			addResolution(link, parsedDoc.path, slugsByPath),
		);
		return {
			kind: classifyBlock(paragraph, headingLines),
			text,
			starts,
			codeBlanked,
			prose: normalizeProse(text),
			unquotedProse: normalizeProse(blankQuotedSpans(text, quotedSpans)),
			sectionIndex: findSectionIndex(sections, starts[0].line),
			links,
			quotedSpans,
		};
	});
}

/**
 * @param {string} line
 * @returns {string} The line with its leading `>` run, and the spaces and
 *   tabs before it, blanked one space per character.
 */
function blankQuoteMarkers(line) {
	return line.replace(QUOTE_MARKERS, blankRun);
}

/**
 * @param {string} run
 * @returns {string} One space per character of the run.
 */
function blankRun(run) {
	return ' '.repeat(run.length);
}

/**
 * @param {Paragraph} paragraph
 * @param {Set<number>} headingLines
 * @returns {Block['kind']}
 */
function classifyBlock({ text, starts }, headingLines) {
	if (headingLines.has(starts[0].line)) return 'heading';
	if (text.startsWith('|')) return 'row';
	if (LIST_ITEM.test(text)) return 'item';
	return 'para';
}

/**
 * Each line's segment of the text blanked on its own, so a code span never
 * runs across a line break.
 *
 * @param {Paragraph} paragraph
 * @returns {string} The text, its length kept.
 */
function blankCodeSpansByLine({ text, starts }) {
	return starts
		.map(function blankLineSegment(start, index) {
			const nextStart = starts[index + 1];
			// WHY `- 1`: a later line's text begins just after the one space that
			// joins it to this one, and that space is kept by the join below.
			const segmentEnd =
				nextStart === undefined ? text.length : nextStart.offset - 1;
			return blankCodeSpans(text.slice(start.offset, segmentEnd));
		})
		.join(' ');
}

/**
 * @param {Paragraph} paragraph
 * @param {string} codeBlanked The paragraph's text, code spans blanked.
 * @returns {LinkSlice[]} Found in `codeBlanked`, sliced from `text`.
 */
function findLinks({ text, starts }, codeBlanked) {
	return [...codeBlanked.matchAll(LINK)].map(function sliceLink(match) {
		const start = match.index;
		const textEnd = start + 1 + match[1].length;
		const end = start + match[0].length;
		return {
			text: text.slice(start + 1, textEnd),
			// WHY `+ 2` and `- 1`: the target sits between the `](` and the `)`.
			target: text.slice(textEnd + 2, end - 1),
			start,
			end,
			line: lineAt(starts, start),
		};
	});
}

/**
 * @param {Paragraph} paragraph
 * @param {string} codeBlanked The paragraph's text, code spans blanked.
 * @returns {QuotedSpan[]} Found in `codeBlanked`, sliced from `text`.
 */
function findQuotedSpans({ text, starts }, codeBlanked) {
	return [...codeBlanked.matchAll(QUOTED_SPAN)].map(
		function sliceQuotedSpan(match) {
			const start = match.index;
			const end = start + match[0].length;
			const spanText = text.slice(start + 1, end - 1);
			return {
				text: spanText,
				start,
				end,
				line: lineAt(starts, start),
				words: countWords(spanText),
				fragments: splitFragments(spanText),
			};
		},
	);
}

/**
 * @param {string} spanText
 * @returns {string[]} Its pieces between ellipses, normalized, their edge
 *   punctuation and spaces removed, empty pieces dropped.
 */
function splitFragments(spanText) {
	return spanText
		.split(ELLIPSIS)
		.map((piece) => normalizeProse(piece).replace(FRAGMENT_EDGE_MARKS, ''))
		.filter((fragment) => fragment !== '');
}

/**
 * @param {string} text
 * @param {QuotedSpan[]} quotedSpans
 * @returns {string} The text with each span, its marks included, blanked.
 */
function blankQuotedSpans(text, quotedSpans) {
	return quotedSpans.reduce(blankQuotedSpan, text);
}

/**
 * @param {string} text
 * @param {QuotedSpan} span
 * @returns {string}
 */
function blankQuotedSpan(text, span) {
	const blank = blankRun(text.slice(span.start, span.end));
	return `${text.slice(0, span.start)}${blank}${text.slice(span.end)}`;
}

/**
 * WHY the count of sections opening at or before the line: they come in line
 * order, so those are a prefix of them, and the last of that prefix runs past
 * the line — only a later heading could end it.
 *
 * @param {SectionBounds[]} sections
 * @param {number} firstLine The block's first line.
 * @returns {number | null} The innermost section holding the line.
 */
function findSectionIndex(sections, firstLine) {
	const openedCount = sections.filter(
		(section) => section.line <= firstLine,
	).length;
	return openedCount === 0 ? null : openedCount - 1;
}

/**
 * @param {SectionBounds} bounds
 * @param {Block[]} blocks The document's.
 * @returns {Section}
 */
function addSectionProse(bounds, blocks) {
	return {
		...bounds,
		prose: joinProse(blocks, bounds.line, bounds.end),
		ownProse: joinProse(blocks, bounds.line, bounds.ownEnd),
	};
}

/**
 * @param {Block[]} blocks
 * @param {number} fromLine
 * @param {number} beforeLine
 * @returns {string} The texts of the blocks whose first line is at least
 *   `fromLine` and before `beforeLine`, joined by one space, then normalized.
 */
function joinProse(blocks, fromLine, beforeLine) {
	const texts = blocks
		.filter(
			(block) =>
				block.starts[0].line >= fromLine && block.starts[0].line < beforeLine,
		)
		.map((block) => block.text);
	return normalizeProse(texts.join(' '));
}

/**
 * @param {LinkSlice} link
 * @param {string} docPath The linking document's path.
 * @param {SlugsByPath} slugsByPath
 * @returns {BlockLink}
 */
function addResolution(link, docPath, slugsByPath) {
	return {
		...link,
		resolution: resolveTarget(link.target, docPath, slugsByPath),
	};
}

/**
 * @param {string} target
 * @param {string} docPath The linking document's path.
 * @param {SlugsByPath} slugsByPath
 * @returns {LinkResolution}
 */
function resolveTarget(target, docPath, slugsByPath) {
	if (isExternal(target)) {
		return {
			status: 'external',
			path: null,
			fragment: null,
			sectionIndex: null,
		};
	}

	const hashIndex = target.indexOf('#');
	const pathPart = hashIndex === -1 ? target : target.slice(0, hashIndex);
	const fragment = hashIndex === -1 ? null : target.slice(hashIndex + 1);
	const path = pathPart === '' ? docPath : resolveFrom(docPath, pathPart);

	const slugs = slugsByPath.get(path);
	if (slugs === undefined) {
		return { status: 'out-of-corpus', path, fragment, sectionIndex: null };
	}
	if (fragment === null) {
		return { status: 'file', path, fragment, sectionIndex: null };
	}

	const sectionIndex = slugs.indexOf(fragment);
	if (sectionIndex === -1) {
		return { status: 'dead-fragment', path, fragment, sectionIndex: null };
	}
	return { status: 'section', path, fragment, sectionIndex };
}

/**
 * @param {string} target
 * @returns {boolean}
 */
function isExternal(target) {
	return SCHEME.test(target) || target.startsWith('/') || target.includes(' ');
}
