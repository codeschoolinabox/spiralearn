/**
 * The bare-citation finder (scripts/README.md § Recognition rules — bare
 * citations): each `§ <cited text>` a changed line writes in prose, with the
 * file it cites. Pure, and part of the Resolve phase: it judges nothing —
 * `checkBareCitations` does — and reads only the fence-blanked lines, so a
 * code fence's lines hold no citation.
 *
 * - **Paragraphs** — as `splitParagraphs` (`./split-paragraphs.mjs`) gives
 *   them, each flattened across its line wraps; its JSDoc holds the rule.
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

import resolveFrom from './resolve-from.mjs';
import splitParagraphs from './split-paragraphs.mjs';

/**
 * @typedef {import('./types.mjs').Paragraph} Paragraph
 * @typedef {{ start: number, end: number, inner: string }} CodeSpan
 * @typedef {{ start: number, end: number }} Span
 * @typedef {{ start: number, end: number, citedPath: string | null }} Mention
 *   A file reference, or a possessive (`citedPath: null`), with its span in
 *   the paragraph's text.
 * @typedef {object} ParagraphReading One paragraph, read once for all its
 *   citations.
 * @property {string} text The paragraph's text.
 * @property {string} linkBlanked `text`, its links blanked.
 * @property {string} prose `text`, its links and code spans blanked.
 * @property {string} codeBlanked `text`, its code spans blanked.
 * @property {Mention[]} mentions Its file references and the possessives
 *   that are not part of one.
 */

/**
 * @param {ParsedDocument[]} parsedDocs The whole corpus, parsed.
 * @param {ChangedLines} changedLines
 * @returns {BareCitation[]}
 */
export default function findBareCitations(parsedDocs, changedLines) {
	const corpus = new Set(parsedDocs.map((doc) => doc.path));
	return parsedDocs.flatMap(function findInDocument(doc) {
		// A path the change does not touch is absent, and `new Set(undefined)`
		// is empty.
		const changed = new Set(changedLines[doc.path]);
		return splitParagraphs(doc).flatMap((paragraph) =>
			findInParagraph(paragraph, doc.path, changed, corpus),
		);
	});
}

// A `.` ends a cited text unless it sits between two digits (`§ 0.2`).
const CITED_TEXT_END = /[\],;:()§]|(?<!\d)\.|\.(?!\d)/;
const ONE_CAPITAL = /^\p{Lu}$/u;
// The last `.`, `?` or `!` followed by whitespace ends the sentence before;
// the leftmost match opens at 0, so its length is where the sentence starts.
const SENTENCE_BREAK = /[^]*[.?!]\s/;
const LINK = /\[[^\]]*\]\([^)]*\)/g;
const MD_TOKEN =
	/(?<![\p{L}\p{N}@./_-])[\p{L}\p{N}@./_-]+\.md(?![\p{L}\p{N}@/_-])/gu;
const WHOLE_MD_TOKEN = /^[\p{L}\p{N}@./_-]+\.md$/u;
const SKILL_SUFFIX = ' skill';
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const POSSESSIVE = /[\p{L}\p{N}](?:['’]s|s['’])(?![\p{L}\p{N}])/gu;
const ITS = /(?<![\p{L}\p{N}])its(?![\p{L}\p{N}])/giu;
const WORD_REFERENCE =
	/(?<![\p{L}\p{N}@./_-])(README|DOCS|DEV|HUMANS|AGENTS|CLAUDE)(?:['’]s)?\s*$/u;
const THE_AND_ANOTHER_WORD = /\bthe\s+\S+\s+$/;
const OPENS_RELATIVE = /^\.\.?\//;

/**
 * @param {Paragraph} paragraph
 * @param {string} citingPath
 * @param {Set<number>} changed
 * @param {Set<string>} corpus
 * @returns {BareCitation[]}
 */
function findInParagraph(paragraph, citingPath, changed, corpus) {
	const reading = readParagraph(paragraph.text, citingPath, corpus);

	/** @type {BareCitation[]} */
	const citations = [];
	for (const { index: at } of paragraph.text.matchAll(/§ /g)) {
		const line = lineAt(paragraph.starts, at);
		if (!changed.has(line)) continue;
		// A blanked `§` sat inside a link or a code span.
		if (reading.prose[at] !== '§') continue;
		if (isInsideDoubleQuotes(reading.codeBlanked, at)) continue;

		const citedText = readCitedText(paragraph.text, at);
		if (citedText === '' || ONE_CAPITAL.test(citedText)) continue;

		citations.push({
			path: citingPath,
			line,
			citedText,
			...readCitedFile(reading, at, citingPath, corpus),
		});
	}
	return citations;
}

/**
 * Blanks the paragraph's code spans and links in turn, offsets kept, and
 * finds its file references and possessives.
 *
 * @param {string} text
 * @param {string} citingPath
 * @param {Set<string>} corpus
 * @returns {ParagraphReading}
 */
function readParagraph(text, citingPath, corpus) {
	/** @type {CodeSpan[]} */
	const codeSpans = findCodeSpans(text);
	const codeBlanked = blankSpans(text, codeSpans);
	/** @type {Span[]} */
	const links = [...codeBlanked.matchAll(LINK)].map(toSpan);
	const linkBlanked = blankSpans(text, links);
	const prose = blankSpans(codeBlanked, links);

	// A code span inside a link is part of the link, which is not read.
	const readSpans = codeSpans.filter((span) => linkBlanked[span.start] === '`');
	const references = [
		...findBareTokens(prose, citingPath, corpus),
		...readSpans
			.map((span) => readCodeSpanReference(span, text, citingPath, corpus))
			.filter((reference) => reference !== null),
	];
	// Blanked, a reference's own `'s` (`DEV.md's`, "the `x` skill's") follows
	// no letter, so it reads as no possessive.
	const possessives = findPossessives(blankSpans(prose, references));

	return {
		text,
		linkBlanked,
		prose,
		codeBlanked,
		mentions: [...references, ...possessives],
	};
}

/**
 * @param {Paragraph['starts']} starts
 * @param {number} at An offset in the paragraph's text.
 * @returns {number} The 1-based line holding that offset.
 */
function lineAt(starts, at) {
	return starts.reduce(
		(line, start) => (start.offset <= at ? start.line : line),
		starts[0].line,
	);
}

/**
 * Straight quotes pair by count; a curly one is open after a `“` with no `”`
 * after it.
 *
 * @param {string} codeBlanked
 * @param {number} at
 * @returns {boolean}
 */
function isInsideDoubleQuotes(codeBlanked, at) {
	const before = codeBlanked.slice(0, at);
	// An odd count of `"` before — an even count of pieces — leaves one open.
	const isStraightOpen = before.split('"').length % 2 === 0;
	return isStraightOpen || before.lastIndexOf('“') > before.lastIndexOf('”');
}

/**
 * @param {string} text
 * @param {number} at The `§`'s offset.
 * @returns {string}
 */
function readCitedText(text, at) {
	// +2: past the `§` and its space.
	const rest = text.slice(at + 2);
	const end = rest.search(CITED_TEXT_END);
	return (end === -1 ? rest : rest.slice(0, end)).trim();
}

/**
 * The cited file, read back from the `§` through its sentence.
 *
 * @param {ParagraphReading} reading
 * @param {number} at The `§`'s offset.
 * @param {string} citingPath
 * @param {Set<string>} corpus
 * @returns {Pick<BareCitation, 'citedPath' | 'citedBy'>}
 */
function readCitedFile(reading, at, citingPath, corpus) {
	const sentenceBreak = SENTENCE_BREAK.exec(reading.text.slice(0, at));
	const sentenceStart = sentenceBreak === null ? 0 : sentenceBreak[0].length;

	const wordReference = readWordReference(
		reading,
		sentenceStart,
		at,
		citingPath,
		corpus,
	);
	if (wordReference !== null) {
		return { citedPath: wordReference.citedPath, citedBy: 'reference' };
	}

	const nearest = reading.mentions
		.filter((mention) => mention.start >= sentenceStart && mention.end <= at)
		.reduce(
			/** @param {Mention | null} near */
			(near, mention) =>
				near === null || mention.end > near.end ? mention : near,
			null,
		);
	if (nearest === null) return { citedPath: citingPath, citedBy: 'fallback' };
	return { citedPath: nearest.citedPath, citedBy: 'reference' };
}

/**
 * One of the six file words standing alone directly before the `§`; after
 * `the` and another word it names some other file, left undetermined.
 *
 * @param {ParagraphReading} reading
 * @param {number} sentenceStart
 * @param {number} at The `§`'s offset.
 * @param {string} citingPath
 * @param {Set<string>} corpus
 * @returns {{ citedPath: string | null } | null} `null` when no such word
 *   stands there.
 */
function readWordReference(reading, sentenceStart, at, citingPath, corpus) {
	// Code spans stay in: a span between the word and the `§` stands between.
	const sentence = reading.linkBlanked.slice(sentenceStart, at);
	const word = WORD_REFERENCE.exec(sentence);
	if (word === null) return null;

	const before = sentence.slice(0, word.index);
	if (THE_AND_ANOTHER_WORD.test(before)) return { citedPath: null };
	return { citedPath: resolveCitedPath(citingPath, `${word[1]}.md`, corpus) };
}

/**
 * A paragraph's code spans, left to right, as CommonMark pairs them: a run of
 * backticks closes at the next run of the same length; a run with no such
 * closer is literal text, and the scan goes on from the run after it.
 *
 * @param {string} text
 * @returns {CodeSpan[]}
 */
function findCodeSpans(text) {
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
		spans.push({
			start: opening.index,
			end: closing.index + closing[0].length,
			inner: text.slice(opening.index + opening[0].length, closing.index),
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
 * @param {string} prose
 * @param {string} citingPath
 * @param {Set<string>} corpus
 * @returns {Mention[]}
 */
function findBareTokens(prose, citingPath, corpus) {
	return [...prose.matchAll(MD_TOKEN)].map((match) => ({
		...toSpan(match),
		citedPath: resolveCitedPath(citingPath, match[0], corpus),
	}));
}

/**
 * A code span whose whole text is a `*.md` token, or that names a skill in the
 * corpus — its span running on over a ` skill` right after it, a `'s` allowed
 * after that and no other letter or digit.
 *
 * @param {CodeSpan} span
 * @param {string} text
 * @param {string} citingPath
 * @param {Set<string>} corpus
 * @returns {Mention | null}
 */
function readCodeSpanReference(span, text, citingPath, corpus) {
	const { start, end, inner } = span;
	if (WHOLE_MD_TOKEN.test(inner)) {
		return {
			start,
			end,
			citedPath: resolveCitedPath(citingPath, inner, corpus),
		};
	}

	const skillPath = `.claude/skills/${inner}/SKILL.md`;
	if (!corpus.has(skillPath)) return null;
	const suffixEnd = end + SKILL_SUFFIX.length;
	// ` skills'` or ` skillset` is a longer word, not the skill's own name.
	const hasSuffix =
		text.startsWith(SKILL_SUFFIX, end) &&
		!LETTER_OR_DIGIT.test(text.charAt(suffixEnd));
	const suffixLength = hasSuffix ? SKILL_SUFFIX.length : 0;
	return { start, end: end + suffixLength, citedPath: skillPath };
}

/**
 * @param {string} prose
 * @returns {Mention[]}
 */
function findPossessives(prose) {
	return [...prose.matchAll(POSSESSIVE), ...prose.matchAll(ITS)].map(
		(match) => ({ ...toSpan(match), citedPath: null }),
	);
}

/**
 * From the citing file's folder, then from the repository root; outside the
 * corpus, a `./` or `../` token from the citing file's folder, any other as
 * written.
 *
 * @param {string} citingPath
 * @param {string} token
 * @param {Set<string>} corpus
 * @returns {string}
 */
function resolveCitedPath(citingPath, token, corpus) {
	const fromFolder = resolveFrom(citingPath, token);
	if (corpus.has(fromFolder)) return fromFolder;
	const fromRoot = resolveFrom('', token);
	if (corpus.has(fromRoot)) return fromRoot;
	return OPENS_RELATIVE.test(token) ? fromFolder : token;
}

/**
 * @param {RegExpExecArray} match
 * @returns {Span} Where the match sits in the text it was matched in.
 */
function toSpan(match) {
	return { start: match.index, end: match.index + match[0].length };
}

/**
 * @param {string} text
 * @param {Span[]} spans
 * @returns {string} `text` with each span's characters replaced by spaces.
 */
function blankSpans(text, spans) {
	return spans.reduce(
		(blanked, { start, end }) =>
			`${blanked.slice(0, start)}${' '.repeat(end - start)}${blanked.slice(end)}`,
		text,
	);
}
