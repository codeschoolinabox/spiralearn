/**
 * The review packet's claim-inbound listing (scripts/README.md § Scope of
 * each check): a sentence that claims something of a section whose own text
 * the change rewrote. It judges nothing. Pure; the inputs are not changed.
 * Text before or after a link is read in its block's `codeBlanked`; a whole
 * word has no letter (`\p{L}`), digit (`\p{N}`) or `_` directly before or
 * after it; words match in any case; whitespace is one or more whitespace
 * characters, a space inside a listed phrase (`stated once`) stands for it,
 * and "any whitespace" allows none.
 *
 * - **Rewritten** — a working section is rewritten when the baseline has no
 *   document of its document's path, or none of that document's sections has
 *   its `slug`, or that section's `ownProse` differs from its own.
 * - **Candidates** — each link of any block whose `resolution.status` is
 *   `'section'` and whose target section (the section at
 *   `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`) is rewritten.
 * - **A claim** — the text after the link opens with `'s` or `’s` with no
 *   letter, digit or `_` directly after it, or with any whitespace and then
 *   one of the whole words `says`, `states`, `requires`, `names`, `lists`,
 *   `carries`, `holds`, `argues`, `defines`, `rules`, `calls`, `puts`,
 *   `above`, `below`; or the text before the link ends with one of the whole
 *   words `argued`, `stated`, `stated once`, `lives`, `live`, `canonical`,
 *   `defined`, `recorded`, `kept`, `listed`, `named`, `carried` — `stated`
 *   and `stated once` with an optional `,` directly after — then whitespace,
 *   `in`, `at` or `by`, then any whitespace; or with the whole word `as` or
 *   `per`, then any whitespace; or a quoted span of the block starts within
 *   five characters of the link's `end`, or ends within five characters of
 *   its `start` — on either side (the distance between the two offsets is
 *   under six).
 * - **Skip** (named, deliberate): a link from inside the section it claims
 *   about — its document is the target's and its block's `sectionIndex` is
 *   the target section's index.
 * - **Finding** — advisory, check `claim-inbound`, the claiming document's
 *   path and the link's line; message `"<excerpt>" claims something of
 *   <path>#<slug>, which this change rewrote; it now opens: "<opening>…" —
 *   re-read the claim against the section as it now reads`, the target's
 *   path and slug, the opening the first 160 characters of the target
 *   section's `ownProse`. The **excerpt** is the 50 characters of the block's
 *   `text` before the link's `start` and the 70 from it, each whitespace run
 *   read as one space, opened with `…` when it starts after the text's start
 *   and closed with `…` when it ends before the text's end. Findings come in
 *   reading order: documents as given, then blocks, then links.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Section} Section
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 * @typedef {import('./types.mjs').QuotedSpan} QuotedSpan
 *
 * @typedef {object} Target The section a link lands on.
 * @property {string} path Its document's path.
 * @property {number} sectionIndex Its index in that document's `sections`.
 * @property {Section} section
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @param {OutlinedDocument[]} baselineDocs The corpus at `HEAD`, outlined.
 * @returns {Finding[]}
 */
export default function listClaimInbound(docs, baselineDocs) {
	const docsByPath = new Map(docs.map((doc) => [doc.path, doc]));
	const baselineDocsByPath = new Map(
		baselineDocs.map((doc) => [doc.path, doc]),
	);

	return docs.flatMap((doc) =>
		doc.blocks.flatMap((block) =>
			block.links.flatMap(function listLinkClaim(link) {
				// 1. A candidate: a link to a section the change rewrote.
				const target = findTarget(link, docsByPath);
				if (target === null || !isRewritten(target, baselineDocsByPath)) {
					return [];
				}

				// 2. Skipped from inside that section; listed when it claims.
				if (isFromInside(doc.path, block, target)) return [];
				if (!isClaim(block, link)) return [];
				return [listClaim(doc.path, block, link, target)];
			}),
		),
	);
}

const WORD_CHARACTER = String.raw`[\p{L}\p{N}_]`;

// WHY no boundary before the word after the link: the text read starts just
// past the link's `)`, so what precedes the word is that `)` or whitespace.
const CLAIM_AFTER = new RegExp(
	String.raw`^(?:['’]s|\s*(?:says|states|requires|names|lists|carries|holds|argues|defines|rules|calls|puts|above|below))(?!${WORD_CHARACTER})`,
	'iu',
);

const CLAIM_BEFORE = new RegExp(
	String.raw`(?<!${WORD_CHARACTER})(?:(?:stated(?:\s+once)?,?|argued|lives|live|canonical|defined|recorded|kept|listed|named|carried)\s+(?:in|at|by)|as|per)\s*$`,
	'iu',
);

const QUOTE_DISTANCE_LIMIT = 6;

const OPENING_LENGTH = 160;

const EXCERPT_BEFORE = 50;

const EXCERPT_FROM = 70;

/**
 * @param {BlockLink} link
 * @param {Map<string, OutlinedDocument>} docsByPath The working corpus.
 * @returns {Target | null} The section the link lands on; null when it lands
 *   on none.
 */
function findTarget({ resolution }, docsByPath) {
	if (resolution.status !== 'section') return null;

	// WHY the casts: a `'section'` resolution names a document of the corpus it
	// was resolved against and an index into its sections
	// (outline-documents.mjs), and that corpus is this one.
	const path = /** @type {string} */ (resolution.path);
	const sectionIndex = /** @type {number} */ (resolution.sectionIndex);
	const targetDoc = /** @type {OutlinedDocument} */ (docsByPath.get(path));
	return { path, sectionIndex, section: targetDoc.sections[sectionIndex] };
}

/**
 * @param {Target} target
 * @param {Map<string, OutlinedDocument>} baselineDocsByPath
 * @returns {boolean} Whether the baseline has no document of its path, no
 *   section of its slug there, or that section's own text otherwise.
 */
function isRewritten({ path, section }, baselineDocsByPath) {
	const baselineSection = baselineDocsByPath
		.get(path)
		?.sections.find((candidate) => candidate.slug === section.slug);
	return (
		baselineSection === undefined ||
		baselineSection.ownProse !== section.ownProse
	);
}

/**
 * @param {string} docPath The linking document's path.
 * @param {Block} block The linking block.
 * @param {Target} target
 * @returns {boolean} Whether the block sits in the target section's own text
 *   — its innermost section is the target, not a child of it.
 */
function isFromInside(docPath, block, target) {
	return docPath === target.path && block.sectionIndex === target.sectionIndex;
}

/**
 * @param {Block} block
 * @param {BlockLink} link
 * @returns {boolean} Whether the words after it, the words before it or a
 *   quoted span beside it make the link a claim.
 */
function isClaim(block, link) {
	const textAfter = block.codeBlanked.slice(link.end);
	const textBefore = block.codeBlanked.slice(0, link.start);
	return (
		CLAIM_AFTER.test(textAfter) ||
		CLAIM_BEFORE.test(textBefore) ||
		block.quotedSpans.some((span) => isQuoteBeside(span, link))
	);
}

/**
 * @param {QuotedSpan} span
 * @param {BlockLink} link
 * @returns {boolean} Whether the span starts within five characters of the
 *   link's end or ends within five of its start, on either side.
 */
function isQuoteBeside(span, link) {
	return (
		Math.abs(span.start - link.end) < QUOTE_DISTANCE_LIMIT ||
		Math.abs(link.start - span.end) < QUOTE_DISTANCE_LIMIT
	);
}

/**
 * @param {string} docPath The claiming document's path.
 * @param {Block} block
 * @param {BlockLink} link
 * @param {Target} target
 * @returns {Finding}
 */
function listClaim(docPath, block, link, target) {
	const home = `${target.path}#${target.section.slug}`;
	const opening = target.section.ownProse.slice(0, OPENING_LENGTH);
	return {
		path: docPath,
		line: link.line,
		check: 'claim-inbound',
		severity: 'advisory',
		message: `"${excerpt(block.text, link.start)}" claims something of ${home}, which this change rewrote; it now opens: "${opening}…" — re-read the claim against the section as it now reads`,
	};
}

/**
 * @param {string} text A block's text.
 * @param {number} anchor An offset in it.
 * @returns {string} The 50 characters before the anchor and the 70 from it,
 *   each whitespace run read as one space, with `…` at a side cut short.
 */
function excerpt(text, anchor) {
	const from = Math.max(0, anchor - EXCERPT_BEFORE);
	const to = anchor + EXCERPT_FROM;
	const squeezed = text.slice(from, to).replace(/\s+/g, ' ');
	const opening = from > 0 ? '…' : '';
	const closing = to < text.length ? '…' : '';
	return `${opening}${squeezed}${closing}`;
}
