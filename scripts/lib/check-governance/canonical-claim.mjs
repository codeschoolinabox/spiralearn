import lineAt from './line-at.mjs';
import normalizeProse from './normalize-prose.mjs';
import relativeLink from './relative-link.mjs';
import findStubLink from './stub-link.mjs';

/**
 * The canonical-claim check (scripts/README.md § Scope of each check): a home
 * claim whose place only forwards. Pure; the input is not changed. Text
 * before a link is read in its block's `codeBlanked`, so a code span reads as
 * spaces; a whole word has no letter (`\p{L}`), digit (`\p{N}`) or `_`
 * directly before or after it; words match in any case; whitespace is one or
 * more whitespace characters, and "any whitespace" allows none.
 *
 * - **The phrases**, each a run of whole words separated by whitespace, its
 *   forms the same phrase: `argued in`; `stated once in` — `stated`, `once`,
 *   an optional `,` directly after `once`, then `in` or `at`; `lives in` —
 *   `lives` or `live`, then `in`; `canonical in`; `source of truth is`.
 * - **A home claim by link** — a link whose preceding text in its block ends
 *   with a phrase, then any whitespace. Its line is the link's; its
 *   **subject** is `<phrase> [<text>](<target>)`, the phrase written in the
 *   first form named above; its **place** is its target section (the section
 *   at `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`).
 * - **A home claim by heading** — in a block's `codeBlanked`, scanning left
 *   to right and resuming after each match: the whole word `argued` or
 *   `stated`, whitespace, `where`, whitespace, `the`, whitespace, a **noun
 *   phrase** — the shortest run of one or more characters holding no `.`, `;`
 *   or `:` — whitespace, `is` or `are`, whitespace, then the whole word
 *   `stated`, `defined`, `given` or `set out` (`set`, whitespace, `out`). Its
 *   line is `line-at.mjs`'s
 *   for the match's start; its subject is the match's offsets of the block's
 *   `text`, each whitespace run read as one space, trimmed, and past 90
 *   characters its first 87 then `…`; its phrase is `argued in` for `argued`
 *   and `stated once in` for `stated`. The noun phrase is read again in
 *   `text`: the text between that `the` and that `is` or `are`, trimmed, then
 *   normalized (`normalize-prose.mjs`) — a code span in it, at its start or
 *   end included, read as its words; its place is
 *   the one section of the corpus, in any document, whose normalized heading
 *   text holds it with no letter or digit (`\p{L}`, `\p{N}`) directly before
 *   or after it.
 * - **Skips** (named, deliberate): a claim by link whose link resolves to a
 *   whole document (`'file'`), or to no section (`'external'`,
 *   `'out-of-corpus'`, `'dead-fragment'` — the links check's); a claim by
 *   heading whose noun phrase names no heading — an empty one names none —
 *   or more than one.
 * - **Reported** when the place is a forwarding stub (`stub-link.mjs`), or
 *   else when the place's **own text** — the blocks whose first line is after
 *   its `line` and before its `ownEnd`, child sections out — holds a link
 *   whose preceding text ends with the same phrase as the claim's, then any
 *   whitespace, and whose target section is not the place itself (the first
 *   such, in reading order). The **fix** is the stub's link, or that link:
 *   its `target` as written when its resolution is `'external'`, else
 *   `relative-link.mjs` from the claiming document's path to its
 *   `resolution.path` with its `resolution.fragment`. No chain of stubs is
 *   followed.
 * - **Finding** — advisory, check `canonical-claim`, the claiming document's
 *   path and the claim's line; message `<subject>: the place it names (<path>
 *   § <heading text>) is a forwarding stub — fix: point at <fix>`, or
 *   `<subject>: the place it names (<path> § <heading text>) forwards it:
 *   "<phrase> [<that link's text>]" — fix: point at <fix>`, the claim's phrase
 *   in its first form and the link's text as written. Findings come in
 *   reading order: documents as given, then blocks, then by offset in the
 *   block (a claim by link at its link's start, a claim by heading at its
 *   match's start).
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Section} Section
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 *
 * @typedef {object} Place The section a home claim names.
 * @property {OutlinedDocument} doc The document holding it.
 * @property {number} sectionIndex Its index in that document's `sections`.
 *
 * @typedef {object} HomeClaim A home claim whose place was found.
 * @property {number} offset Where it starts in its block's `text`.
 * @property {number} line
 * @property {string} subject
 * @property {string} phrase Its phrase, in its first form.
 * @property {Place} place
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkCanonicalClaims(docs) {
	return docs.flatMap((doc) =>
		doc.blocks.flatMap((block) => judgeBlockClaims(block, doc.path, docs)),
	);
}

const PHRASES = [
	{ firstForm: 'argued in', ending: /(?<![\p{L}\p{N}_])argued\s+in\s*$/iu },
	{
		firstForm: 'stated once in',
		ending: /(?<![\p{L}\p{N}_])stated\s+once,?\s+(?:in|at)\s*$/iu,
	},
	{ firstForm: 'lives in', ending: /(?<![\p{L}\p{N}_])lives?\s+in\s*$/iu },
	{
		firstForm: 'canonical in',
		ending: /(?<![\p{L}\p{N}_])canonical\s+in\s*$/iu,
	},
	{
		firstForm: 'source of truth is',
		ending: /(?<![\p{L}\p{N}_])source\s+of\s+truth\s+is\s*$/iu,
	},
];

// WHY the `d` flag: the noun phrase is read again in `text`, between the
// offsets of the second group — the whitespace and words between `the` and
// `is` or `are` — which only the match's indices give.
// WHY one `\s` on each side of the noun phrase, not `\s+`: its characters
// include whitespace, so a longer run joins it and is trimmed when it is read.
// A greedy `\s+` before it would swallow a blanked code span and push the
// match past the first `is` or `are` — not the shortest run — and backtrack
// in cubic time over a long blank run.
const HEADING_CLAIM =
	/(?<![\p{L}\p{N}_])(argued|stated)\s+where\s+the(\s[^.;:]+?\s)(?:is|are)\s+(?:stated|defined|given|set\s+out)(?![\p{L}\p{N}_])/dgiu;

const LETTER_OR_DIGIT_AT_END = /[\p{L}\p{N}]$/u;

const LETTER_OR_DIGIT_AT_START = /^[\p{L}\p{N}]/u;

const SUBJECT_LIMIT = 90;

const SUBJECT_CUT = 87;

/**
 * @param {Block} block
 * @param {string} docPath The path of the document holding the block.
 * @param {OutlinedDocument[]} docs
 * @returns {Finding[]} The block's reported home claims, by offset.
 */
function judgeBlockClaims(block, docPath, docs) {
	const claims = [
		...block.links.flatMap((link) => readLinkClaim(link, block, docs)),
		...[...block.codeBlanked.matchAll(HEADING_CLAIM)].flatMap((match) =>
			readHeadingClaim(match, block, docs),
		),
	].sort((first, second) => first.offset - second.offset);

	return claims.flatMap((claim) => judgeClaim(claim, docPath));
}

/**
 * @param {BlockLink} link A link of `block`.
 * @param {Block} block
 * @param {OutlinedDocument[]} docs
 * @returns {HomeClaim[]} The link's home claim, or none when no phrase ends
 *   the text before it or it lands on no section.
 */
function readLinkClaim(link, block, docs) {
	const phrase = findPhraseBefore(block.codeBlanked, link.start);
	if (phrase === null || link.resolution.status !== 'section') return [];

	// WHY the casts: a link resolving to `'section'` lands in a document given
	// and carries that section's index.
	const doc = /** @type {OutlinedDocument} */ (
		docs.find((candidate) => candidate.path === link.resolution.path)
	);
	const sectionIndex = /** @type {number} */ (link.resolution.sectionIndex);

	return [
		{
			offset: link.start,
			line: link.line,
			subject: `${phrase} [${link.text}](${link.target})`,
			phrase,
			place: { doc, sectionIndex },
		},
	];
}

/**
 * @param {RegExpExecArray} match A match of `HEADING_CLAIM` in the block's
 *   `codeBlanked`.
 * @param {Block} block
 * @param {OutlinedDocument[]} docs
 * @returns {HomeClaim[]} The match's home claim, or none when its noun phrase
 *   names no heading, or more than one.
 */
function readHeadingClaim(match, block, docs) {
	// WHY the cast: the regex has the `d` flag, and its second group always
	// takes part in a match.
	const [nounStart, nounEnd] = /** @type {RegExpIndicesArray} */ (
		match.indices
	)[2];
	const noun = normalizeProse(block.text.slice(nounStart, nounEnd));
	if (noun === '') return [];

	const place = findNamedPlace(noun, docs);
	if (place === null) return [];

	return [
		{
			offset: match.index,
			line: lineAt(block.starts, match.index),
			subject: shorten(
				block.text.slice(match.index, match.index + match[0].length),
			),
			phrase:
				match[1].toLowerCase() === 'argued' ? 'argued in' : 'stated once in',
			place,
		},
	];
}

/**
 * @param {string} codeBlanked A block's text, code spans blanked.
 * @param {number} offset Where a link starts.
 * @returns {string | null} The first form of the phrase that ends the text
 *   before the offset, then any whitespace; null when none does.
 */
function findPhraseBefore(codeBlanked, offset) {
	const textBefore = codeBlanked.slice(0, offset);
	const phrase = PHRASES.find((candidate) => candidate.ending.test(textBefore));
	return phrase === undefined ? null : phrase.firstForm;
}

/**
 * @param {string} noun A noun phrase, normalized and not empty.
 * @param {OutlinedDocument[]} docs
 * @returns {Place | null} The one section of the corpus whose normalized
 *   heading text holds the noun phrase as a whole; null when none does, or
 *   more than one.
 */
function findNamedPlace(noun, docs) {
	const places = docs.flatMap((doc) =>
		doc.sections.flatMap((section, sectionIndex) =>
			holdsBounded(normalizeProse(section.text), noun)
				? [{ doc, sectionIndex }]
				: [],
		),
	);
	return places.length === 1 ? places[0] : null;
}

/**
 * @param {string} heading
 * @param {string} noun Not empty.
 * @returns {boolean} Whether the heading holds the noun with no letter or
 *   digit directly before or after it.
 */
function holdsBounded(heading, noun) {
	return Array.from({ length: heading.length }, (_, offset) => offset).some(
		(offset) =>
			heading.startsWith(noun, offset) &&
			!LETTER_OR_DIGIT_AT_END.test(heading.slice(0, offset)) &&
			!LETTER_OR_DIGIT_AT_START.test(heading.slice(offset + noun.length)),
	);
}

/**
 * @param {HomeClaim} claim
 * @param {string} claimPath The path of the claiming document.
 * @returns {Finding[]} One finding when the claim's place is a forwarding
 *   stub or forwards it; none otherwise.
 */
function judgeClaim(claim, claimPath) {
	const { doc, sectionIndex } = claim.place;
	const section = doc.sections[sectionIndex];
	const named = `${claim.subject}: the place it names (${doc.path} § ${section.text})`;

	const stubLink = findStubLink(doc, section);
	if (stubLink !== null) {
		const fix = writeFix(stubLink, claimPath);
		return [
			buildFinding(
				claim,
				claimPath,
				`${named} is a forwarding stub — fix: point at ${fix}`,
			),
		];
	}

	const forward = findForward(claim);
	if (forward === undefined) return [];

	const fix = writeFix(forward, claimPath);
	return [
		buildFinding(
			claim,
			claimPath,
			`${named} forwards it: "${claim.phrase} [${forward.text}]" — fix: point at ${fix}`,
		),
	];
}

/**
 * @param {HomeClaim} claim
 * @returns {BlockLink | undefined} The first link of the place's own text
 *   whose preceding text ends with the claim's phrase and whose target
 *   section is not the place itself.
 */
function findForward(claim) {
	const { doc, sectionIndex } = claim.place;
	const section = doc.sections[sectionIndex];
	return doc.blocks
		.filter((block) => isInOwnText(block, section))
		.flatMap((block) =>
			block.links.filter(
				(link) =>
					findPhraseBefore(block.codeBlanked, link.start) === claim.phrase &&
					!isLinkToPlace(link, claim.place),
			),
		)
		.at(0);
}

/**
 * @param {Block} block
 * @param {Section} section
 * @returns {boolean} Whether the block's first line is after the heading's
 *   line and before the section's first child, or its end.
 */
function isInOwnText(block, section) {
	const firstLine = block.starts[0].line;
	return firstLine > section.line && firstLine < section.ownEnd;
}

/**
 * @param {BlockLink} link
 * @param {Place} place
 * @returns {boolean}
 */
function isLinkToPlace(link, place) {
	// WHY no status check: only a link resolving to `'section'` carries a
	// section index; every other one's is null.
	return (
		link.resolution.path === place.doc.path &&
		link.resolution.sectionIndex === place.sectionIndex
	);
}

/**
 * @param {BlockLink} link The stub's link, or the forward.
 * @param {string} claimPath The path of the claiming document.
 * @returns {string} The link's target as written when it is external, else
 *   a link to where it lands, written from the claiming document.
 */
function writeFix(link, claimPath) {
	if (link.resolution.status === 'external') return link.target;

	// WHY the cast: only an external link resolves to no path.
	const path = /** @type {string} */ (link.resolution.path);
	return relativeLink(claimPath, path, link.resolution.fragment);
}

/**
 * @param {HomeClaim} claim
 * @param {string} claimPath The path of the claiming document.
 * @param {string} message
 * @returns {Finding}
 */
function buildFinding(claim, claimPath, message) {
	return {
		path: claimPath,
		line: claim.line,
		check: 'canonical-claim',
		severity: 'advisory',
		message,
	};
}

/**
 * @param {string} text
 * @returns {string} The text with each whitespace run read as one space,
 *   trimmed; past 90 characters, its first 87 then `…`.
 */
function shorten(text) {
	const squeezed = text.replace(/\s+/g, ' ').trim();
	return squeezed.length > SUBJECT_LIMIT
		? `${squeezed.slice(0, SUBJECT_CUT)}…`
		: squeezed;
}
