import normalizeProse from './normalize-prose.mjs';
import relativeLink from './relative-link.mjs';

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
 * @typedef {import('./types.mjs').Section} Section
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 * @typedef {import('./types.mjs').QuotedSpan} QuotedSpan
 *
 * @typedef {object} PlacedBlock A block and the document it stands in.
 * @property {OutlinedDocument} doc
 * @property {Block} block
 *
 * @typedef {object} ReadCorpus What every quote is judged against, read once.
 * @property {OutlinedDocument[]} docs The working corpus.
 * @property {PlacedBlock[]} workingBlocks Its blocks, in reading order.
 * @property {PlacedBlock[]} lostBlocks The baseline's lost blocks, in
 *   reading order.
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @param {OutlinedDocument[]} baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function checkQuoteSources(docs, baselineDocs) {
	// 1. The corpus read once: every working block, and the baseline blocks
	//    whose unquoted prose no working block has.
	const workingBlocks = placeBlocks(docs);
	const workingProse = new Set(
		workingBlocks.map((placed) => placed.block.unquotedProse),
	);
	const lostBlocks = placeBlocks(baselineDocs).filter(
		(placed) => !workingProse.has(placed.block.unquotedProse),
	);
	const corpus = { docs, workingBlocks, lostBlocks };

	// 2. Each quote in reading order, quote-source first, so one finding at
	//    most per quote.
	return workingBlocks.flatMap(function judgeBlockQuotes(quoting) {
		return quoting.block.quotedSpans
			.filter((span) => span.words >= MIN_QUOTE_WORDS)
			.flatMap((quote) => judgeQuote(quote, quoting, corpus));
	});
}

const MIN_QUOTE_WORDS = 4;

const MAX_GAP_WORDS = 3;

const CONNECTING_WORDS = new Set([
	"'s",
	'says',
	'reads',
	'states',
	'calls',
	'puts',
	'in',
	'from',
	'per',
	'see',
	'as',
	'its',
	'the',
	'wording',
	'phrase',
	'sentence',
	'words',
]);

const GAP_MARKS_READ_AS_SPACES = /[()[\]:,—–]/g;

const SENTENCE_BREAK = /(?<=[.!?;:])\s+/;

/**
 * @param {OutlinedDocument[]} docs
 * @returns {PlacedBlock[]} Every block of the documents, in reading order.
 */
function placeBlocks(docs) {
	return docs.flatMap((doc) => doc.blocks.map((block) => ({ doc, block })));
}

/**
 * @param {QuotedSpan} quote
 * @param {PlacedBlock} quoting The block holding the quote.
 * @param {ReadCorpus} corpus
 * @returns {Finding[]} Its quote-source finding, else its quote-orphaned
 *   finding, else none.
 */
function judgeQuote(quote, quoting, corpus) {
	const sourceFinding = judgeQuoteSource(quote, quoting, corpus);
	if (sourceFinding !== null) return [sourceFinding];

	const orphanFinding = judgeQuoteOrphaned(quote, quoting, corpus);
	return orphanFinding === null ? [] : [orphanFinding];
}

/**
 * @param {QuotedSpan} quote
 * @param {PlacedBlock} quoting
 * @param {ReadCorpus} corpus
 * @returns {Finding | null}
 */
function judgeQuoteSource(quote, quoting, corpus) {
	const link = findQuoteLink(quote, quoting.block);
	if (link === null) return null;
	const { status, path, sectionIndex } = link.resolution;
	// An external link, one leaving the corpus and one naming a dead fragment
	// are the links check's.
	if (status !== 'section' && status !== 'file') return null;

	// WHY the cast: a link resolving to 'section' or 'file' names a document
	// of the corpus it was resolved against — this one.
	const citedDoc = /** @type {OutlinedDocument} */ (
		corpus.docs.find((doc) => doc.path === path)
	);
	// WHY null means the whole document: sectionIndex is null at 'file' only.
	const citedSection =
		sectionIndex === null ? null : citedDoc.sections[sectionIndex];
	const isSelfCitation =
		citedDoc.path === quoting.doc.path && isInPlace(quote.line, citedSection);
	if (isSelfCitation) return null;

	const haystack = readHaystack(citedDoc, citedSection, quoting.block);
	if (holdsInOrder(haystack, quote.fragments)) return null;

	const citedPlace =
		citedSection === null
			? citedDoc.path
			: `${citedDoc.path} § ${citedSection.text}`;
	const fix = suggestFix(quote, quoting, corpus.workingBlocks, haystack);
	return {
		path: quoting.doc.path,
		line: quote.line,
		check: 'quote-source',
		severity: 'error',
		message: `quote "${shorten(quote.text)}" no longer appears in ${citedPlace} — fix: ${fix}`,
	};
}

/**
 * @param {QuotedSpan} quote
 * @param {Block} block The block holding it.
 * @returns {BlockLink | null} Of the block's links beside the quote and
 *   joined to it by a tight gap, the one with the fewest characters between
 *   them; the first in reading order on a tie.
 */
function findQuoteLink(quote, block) {
	const joined = block.links.flatMap(function joinByTightGap(link) {
		const gap = readGap(link, quote, block.codeBlanked);
		return gap !== null && isTightGap(gap)
			? [{ link, gapLength: gap.length }]
			: [];
	});
	const fewest = Math.min(...joined.map((candidate) => candidate.gapLength));
	const nearest = joined.find((candidate) => candidate.gapLength === fewest);
	return nearest === undefined ? null : nearest.link;
}

/**
 * @param {BlockLink} link
 * @param {QuotedSpan} quote
 * @param {string} codeBlanked The block's text, code spans blanked.
 * @returns {string | null} The text between the two; null when they overlap.
 */
function readGap(link, quote, codeBlanked) {
	if (link.end <= quote.start) return codeBlanked.slice(link.end, quote.start);
	if (link.start >= quote.end) return codeBlanked.slice(quote.end, link.start);
	return null;
}

/**
 * WHY no separate test for a `"` or a sentence's end: each stands in a word
 * of the gap, and no connecting word holds one.
 *
 * @param {string} gap
 * @returns {boolean}
 */
function isTightGap(gap) {
	const words =
		gap
			.replaceAll('’', "'")
			.replace(GAP_MARKS_READ_AS_SPACES, ' ')
			.match(/\S+/g) ?? [];
	return (
		words.length <= MAX_GAP_WORDS &&
		words.every((word) => CONNECTING_WORDS.has(word.toLowerCase()))
	);
}

/**
 * @param {number} line
 * @param {Section | null} section Null for a whole document.
 * @returns {boolean} Whether the line is at least the section's line and
 *   before its end; always, for a whole document.
 */
function isInPlace(line, section) {
	return section === null || (line >= section.line && line < section.end);
}

/**
 * @param {OutlinedDocument} citedDoc
 * @param {Section | null} citedSection Null for the whole document.
 * @param {Block} quotingBlock Left out.
 * @returns {string} The texts of the cited place's blocks, joined by one
 *   space, then normalized.
 */
function readHaystack(citedDoc, citedSection, quotingBlock) {
	const texts = citedDoc.blocks
		.filter(
			(block) =>
				block !== quotingBlock && isInPlace(block.starts[0].line, citedSection),
		)
		.map((block) => block.text);
	return normalizeProse(texts.join(' '));
}

/**
 * @param {string} text
 * @param {string[]} fragments
 * @returns {boolean} Whether every fragment occurs in the text in order, each
 *   searched from just past the previous one's occurrence.
 */
function holdsInOrder(text, fragments) {
	let searchFrom = 0;
	for (const fragment of fragments) {
		const at = text.indexOf(fragment, searchFrom);
		if (at === -1) return false;
		searchFrom = at + fragment.length;
	}
	return true;
}

/**
 * @param {QuotedSpan} quote
 * @param {PlacedBlock} quoting
 * @param {PlacedBlock[]} workingBlocks
 * @param {string} haystack The cited place's.
 * @returns {string} The first fix that applies.
 */
function suggestFix(quote, quoting, workingBlocks, haystack) {
	const home = workingBlocks.find(
		(placed) =>
			placed.block !== quoting.block &&
			holdsInOrder(placed.block.unquotedProse, quote.fragments),
	);
	if (home !== undefined) {
		const homeSection = findBlockSection(home);
		const link = relativeLink(
			quoting.doc.path,
			home.doc.path,
			homeSection === null ? null : homeSection.slug,
		);
		return `the phrase now lives in ${nameBlockPlace(home)} — cite ${link}`;
	}

	const closest = findClosestSentence(haystack, quote.fragments);
	if (closest !== null) {
		return `re-quote the cited section's current wording, closest: "${shorten(closest)}"`;
	}
	return 'reword the quote, or restore its source';
}

/**
 * @param {string} haystack
 * @param {string[]} fragments
 * @returns {string | null} Of the haystack's sentences, the one holding the
 *   most of the quote's distinct trigrams, the first on a tie; null when none
 *   holds one.
 */
function findClosestSentence(haystack, fragments) {
	const quoteTrigrams = [...listTrigrams(fragments.join(' '))];
	const sentences = haystack.split(SENTENCE_BREAK);
	const sharedCounts = sentences.map(function countSharedTrigrams(sentence) {
		const sentenceTrigrams = listTrigrams(sentence);
		return quoteTrigrams.filter((trigram) => sentenceTrigrams.has(trigram))
			.length;
	});
	const most = Math.max(...sharedCounts);
	return most === 0 ? null : sentences[sharedCounts.indexOf(most)];
}

/**
 * @param {string} text
 * @returns {Set<string>} Each three consecutive words of the text split at
 *   each space, a repeat kept once.
 */
function listTrigrams(text) {
	const words = text.split(' ');
	// Each word with two more after it opens a trigram.
	const openers = words.slice(0, -2);
	return new Set(
		openers.map((_opener, index) => words.slice(index, index + 3).join(' ')),
	);
}

/**
 * @param {QuotedSpan} quote
 * @param {PlacedBlock} quoting
 * @param {ReadCorpus} corpus
 * @returns {Finding | null}
 */
function judgeQuoteOrphaned(quote, quoting, corpus) {
	const source = corpus.lostBlocks.find((lost) =>
		holdsInOrder(lost.block.unquotedProse, quote.fragments),
	);
	if (source === undefined) return null;
	const isStillSaid = corpus.workingBlocks.some((placed) =>
		holdsInOrder(placed.block.unquotedProse, quote.fragments),
	);
	if (isStillSaid) return null;

	return {
		path: quoting.doc.path,
		line: quote.line,
		check: 'quote-orphaned',
		severity: 'advisory',
		message: `quote "${shorten(quote.text)}" lost its source: at HEAD it stood unquoted in ${nameBlockPlace(source)}, and nothing in the working corpus says it now — fix: re-quote the source's new wording, or restore the source`,
	};
}

/**
 * @param {PlacedBlock} placed
 * @returns {Section | null} The section at the block's `sectionIndex`; null
 *   above the first heading.
 */
function findBlockSection(placed) {
	const { sectionIndex } = placed.block;
	return sectionIndex === null ? null : placed.doc.sections[sectionIndex];
}

/**
 * @param {PlacedBlock} placed
 * @returns {string} `<path> § <heading text>`, the heading `(top)` above the
 *   first heading.
 */
function nameBlockPlace(placed) {
	const section = findBlockSection(placed);
	return `${placed.doc.path} § ${section === null ? '(top)' : section.text}`;
}

/**
 * @param {string} text
 * @returns {string} The text with each whitespace run read as one space,
 *   trimmed; past 90 characters, its first 87 then `…`.
 */
function shorten(text) {
	const squeezed = text.replace(/\s+/g, ' ').trim();
	return squeezed.length > 90 ? `${squeezed.slice(0, 87)}…` : squeezed;
}
