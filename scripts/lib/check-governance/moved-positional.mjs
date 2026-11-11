import countWords from './count-words.mjs';
import lineAt from './line-at.mjs';
import normalizeProse from './normalize-prose.mjs';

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
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 * @typedef {import('./types.mjs').Finding} Finding
 *
 * @typedef {object} Sentence A sentence of a block, and where it stands.
 * @property {OutlinedDocument} doc Its document.
 * @property {number} blockIndex Its block's index in the document's `blocks`.
 * @property {number} start Its offset in the block's `text`.
 * @property {number} end Just past its last character.
 * @property {string} key Its text, normalized.
 * @property {string} home `<path>#<slug>`.
 *
 * @typedef {'above' | 'below'} Side
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @param {OutlinedDocument[]} baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listMovedPositional(docs, baselineDocs) {
	// 1. The baseline's sentences, read once and grouped by key, each group in
	//    reading order.
	const baselineByKey = groupByKey(baselineDocs.flatMap(readSentences));

	// 2. Each working sentence that moved, listed when it holds a position word
	//    or a same-document link — in reading order, as the sentences come.
	return docs
		.flatMap(readSentences)
		.flatMap((sentence) => listIfMoved(sentence, baselineByKey));
}

const MIN_SENTENCE_WORDS = 8;

const MIN_NEIGHBOUR_WORDS = 4;

const EXCERPT_BEFORE = 50;

const EXCERPT_FROM = 70;

// WHY no `i` flag: with `u` it would let `\p{Lu}` match a lower-case letter.
const SENTENCE_END = /[.!?;:](?=\s+[\p{Lu}*_`"(\[])/gu;

const POSITION_WORD =
	/(?<![\p{L}\p{N}_])(?:above|below|this\s+(?:section|file|document|table|list|paragraph|step)|the\s+following|preceding|the\s+(?:next|previous)\s+(?:section|paragraph)|(?:two|three|four|five)\s+(?:paragraphs|sections|bullets|items))(?![\p{L}\p{N}_])/iu;

const WHITESPACE_RUN = /\s+/g;

const RE_READ =
	' — re-read it where it now stands: does each position word and link still point where it meant?';

/**
 * @param {OutlinedDocument} doc
 * @returns {Sentence[]} Its sentences, in reading order.
 */
function readSentences(doc) {
	return doc.blocks.flatMap(function readBlockSentences(block, blockIndex) {
		const slug =
			block.sectionIndex === null ? '' : doc.sections[block.sectionIndex].slug;
		return splitPieces(block.text)
			.filter(({ start, end }) => isSentence(block, start, end))
			.map(({ start, end }) => ({
				doc,
				blockIndex,
				start,
				end,
				key: normalizeProse(block.text.slice(start, end)),
				home: `${doc.path}#${slug}`,
			}));
	});
}

/**
 * @param {Block} block
 * @param {number} start A piece's offset in the block's `text`.
 * @param {number} end Just past the piece's last character.
 * @returns {boolean} Whether the piece is a sentence: a heading holds none,
 *   and a piece needs eight words.
 */
function isSentence(block, start, end) {
	return (
		block.kind !== 'heading' &&
		countWords(block.text.slice(start, end)) >= MIN_SENTENCE_WORDS
	);
}

/**
 * @param {string} text A block's.
 * @returns {{ start: number, end: number }[]} The pieces it splits into, in
 *   order, together covering it.
 */
function splitPieces(text) {
	const cuts = [...text.matchAll(SENTENCE_END)].map((match) => match.index + 1);
	const ends = [...cuts, text.length];
	return [0, ...cuts].map((start, index) => ({ start, end: ends[index] }));
}

/**
 * @param {Sentence[]} sentences In reading order.
 * @returns {Map<string, Sentence[]>} The sentences of each key, in reading
 *   order.
 */
function groupByKey(sentences) {
	/** @type {Map<string, Sentence[]>} */
	const byKey = new Map();
	for (const sentence of sentences) {
		byKey.set(sentence.key, [...(byKey.get(sentence.key) ?? []), sentence]);
	}
	return byKey;
}

/**
 * @param {Sentence} sentence A working sentence.
 * @param {Map<string, Sentence[]>} baselineByKey
 * @returns {Finding[]} Its one finding when it moved and holds a position word
 *   or a same-document link; none otherwise.
 */
function listIfMoved(sentence, baselineByKey) {
	const sameKey = baselineByKey.get(sentence.key) ?? [];
	const oldPlace = sameKey[0];
	if (
		oldPlace === undefined ||
		sameKey.some((other) => other.home === sentence.home)
	) {
		return [];
	}

	const block = sentence.doc.blocks[sentence.blockIndex];
	const positionWord = POSITION_WORD.exec(
		block.codeBlanked.slice(sentence.start, sentence.end),
	);
	const link = block.links.find((candidate) =>
		isSameDocumentLink(candidate, sentence),
	);
	const anchor =
		positionWord === null ? link?.start : sentence.start + positionWord.index;
	if (anchor === undefined) return [];

	const side = readSide(positionWord);
	const message = [
		`"${excerpt(block.text, anchor)}" moved from ${oldPlace.home}`,
		side === null ? '' : describeCameAlong(oldPlace, sentence, side),
		link === undefined ? '' : `; same-document link ${link.target}`,
		RE_READ,
	].join('');
	return [
		{
			path: sentence.doc.path,
			line: lineAt(block.starts, anchor),
			check: 'moved-positional',
			severity: 'advisory',
			message,
		},
	];
}

/**
 * WHY the path alone: an external link's resolution has a null path, so it
 * never equals its document's.
 *
 * @param {BlockLink} link
 * @param {Sentence} sentence
 * @returns {boolean} Whether the link starts inside the sentence and resolves
 *   into the sentence's own document.
 */
function isSameDocumentLink(link, { doc, start, end }) {
	return (
		link.start >= start && link.start < end && link.resolution.path === doc.path
	);
}

/**
 * @param {RegExpExecArray | null} positionWord The sentence's first.
 * @returns {Side | null} `above` or `below` in lower case, when the first
 *   position word is one of them.
 */
function readSide(positionWord) {
	const word = positionWord?.[0].toLowerCase();
	return word === 'above' || word === 'below' ? word : null;
}

/**
 * @param {Sentence} oldPlace
 * @param {Sentence} sentence The moved sentence.
 * @param {Side} side
 * @returns {string} The `; <k>/<n> …` part of the message.
 */
function describeCameAlong(oldPlace, sentence, side) {
	const neighbours = findNeighbours(oldPlace, side);
	const workingProses = sentence.doc.blocks
		.filter((_block, index) => isOnSide(index, sentence.blockIndex, side))
		.map((block) => block.prose);
	const cameAlong = neighbours.filter((neighbour) =>
		workingProses.includes(neighbour.prose),
	).length;
	const none = neighbours.length > 0 && cameAlong === 0 ? ' — NONE' : '';
	return `; ${cameAlong}/${neighbours.length} of the blocks ${side} it there came along${none}`;
}

/**
 * @param {Sentence} oldPlace
 * @param {Side} side
 * @returns {Block[]} The blocks on that side of the old place's block, in its
 *   section, that are not headings and hold four or more words.
 */
function findNeighbours({ doc, blockIndex }, side) {
	const { sectionIndex } = doc.blocks[blockIndex];
	if (sectionIndex === null) return [];

	const section = doc.sections[sectionIndex];
	return doc.blocks.filter(function isNeighbour(block, index) {
		const firstLine = block.starts[0].line;
		return (
			isOnSide(index, blockIndex, side) &&
			block.kind !== 'heading' &&
			countWords(block.text) >= MIN_NEIGHBOUR_WORDS &&
			firstLine >= section.line &&
			firstLine < section.end
		);
	});
}

/**
 * @param {number} index A block's index.
 * @param {number} ownIndex The index it is placed against.
 * @param {Side} side
 * @returns {boolean} Whether `index` lies on that side of `ownIndex`.
 */
function isOnSide(index, ownIndex, side) {
	return side === 'below' ? index > ownIndex : index < ownIndex;
}

/**
 * @param {string} text A block's.
 * @param {number} anchor
 * @returns {string} The text around the anchor, its whitespace runs squeezed,
 *   with an ellipsis at each end that cuts the text.
 */
function excerpt(text, anchor) {
	const start = Math.max(0, anchor - EXCERPT_BEFORE);
	const end = anchor + EXCERPT_FROM;
	const squeezed = text.slice(start, end).replace(WHITESPACE_RUN, ' ');
	const opening = start > 0 ? '…' : '';
	const closing = end < text.length ? '…' : '';
	return `${opening}${squeezed}${closing}`;
}
