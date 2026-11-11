/**
 * The self-link check (scripts/README.md § Scope of each check): a link, in
 * citation position, to the section it sits in — text that moved to the
 * place it pointed at. Pure; the input is not changed.
 *
 * - **Candidates** — each link of a block that is not a heading block,
 *   resolving to `'section'` in its own document (`resolution.path` is the
 *   document's path), whose `resolution.sectionIndex` equals its block's
 *   `sectionIndex` — the innermost section holding it, so a child section
 *   citing its parent is not one.
 * - **Citation position** (the glossary's term) — read in the block's
 *   `codeBlanked`: the link directly follows a `(`; or the text before it
 *   ends with a citing word — `see`, `per`, `in`, `from`, `as`, `cf.` or
 *   `under`, in any case, with no letter (`\p{L}`), digit (`\p{N}`) or `_`
 *   directly before it — then whitespace; or `'s` or `’s` directly follows
 *   the link, with no letter, digit or `_` directly after it.
 * - **Skips** (named, deliberate): a link in a heading block, and a link
 *   outside citation position — a self-link written as a noun in its
 *   sentence ("the untyped consumer [§ 13](#13) exists to protect") among
 *   them; that no self-link outside citation position is reported is a
 *   stated limit.
 * - **Finding** — advisory, check `self-link`, the document's path and the
 *   link's line; message `[<text>](<target>) points at § <heading text>, the
 *   section it sits in — fix: if the text moved here, drop the pointer or aim
 *   it at the place it meant`. Findings come in reading order: documents as
 *   given, then blocks, then links.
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
export default function checkSelfLinks(docs) {
	return docs.flatMap(findDocumentSelfLinks);
}

const CITING_WORD_BEFORE =
	/(?<![\p{L}\p{N}_])(?:see|per|in|from|as|cf\.|under)\s+$/iu;

const POSSESSIVE_AFTER = /^['’]s(?![\p{L}\p{N}_])/u;

/**
 * @param {OutlinedDocument} doc
 * @returns {Finding[]} Its self-links in citation position, in reading order.
 */
function findDocumentSelfLinks(doc) {
	return doc.blocks
		.filter((block) => block.kind !== 'heading')
		.flatMap((block) => findBlockSelfLinks(block, doc));
}

/**
 * @param {Block} block A block of `doc` that is not a heading block.
 * @param {OutlinedDocument} doc
 * @returns {Finding[]}
 */
function findBlockSelfLinks(block, doc) {
	return block.links
		.filter(
			(link) =>
				isLinkToOwnSection(link, block, doc.path) &&
				isInCitationPosition(link, block.codeBlanked),
		)
		.map((link) => buildFinding(link, doc));
}

/**
 * @param {BlockLink} link
 * @param {Block} block The block holding the link.
 * @param {string} docPath The path of the document holding the block.
 * @returns {boolean} Whether the link lands on the innermost section holding
 *   its block.
 */
function isLinkToOwnSection(link, block, docPath) {
	return (
		link.resolution.status === 'section' &&
		link.resolution.path === docPath &&
		link.resolution.sectionIndex === block.sectionIndex
	);
}

/**
 * @param {BlockLink} link
 * @param {string} codeBlanked The block's text, code spans blanked.
 * @returns {boolean}
 */
function isInCitationPosition(link, codeBlanked) {
	const textBefore = codeBlanked.slice(0, link.start);
	return (
		textBefore.endsWith('(') ||
		CITING_WORD_BEFORE.test(textBefore) ||
		POSSESSIVE_AFTER.test(codeBlanked.slice(link.end))
	);
}

/**
 * @param {BlockLink} link A self-link of `doc`.
 * @param {OutlinedDocument} doc
 * @returns {Finding}
 */
function buildFinding(link, doc) {
	// WHY the cast: a link resolving to `'section'` always carries its index.
	const sectionIndex = /** @type {number} */ (link.resolution.sectionIndex);
	const headingText = doc.sections[sectionIndex].text;
	return {
		path: doc.path,
		line: link.line,
		check: 'self-link',
		severity: 'advisory',
		message: `[${link.text}](${link.target}) points at § ${headingText}, the section it sits in — fix: if the text moved here, drop the pointer or aim it at the place it meant`,
	};
}
