import relativeLink from './relative-link.mjs';
import findStubLink from './stub-link.mjs';

/**
 * The stub-target check (scripts/README.md § Scope of each check): a link that
 * lands on a forwarding stub. Pure; the input is not changed.
 *
 * - **Candidates** — every link of every block whose `resolution.status` is
 *   `'section'`; its **target section** is the section at
 *   `resolution.sectionIndex` of the document whose path is
 *   `resolution.path`. A candidate is reported when `stub-link.mjs` finds a
 *   stub link in its target section.
 * - **Skips** (named, deliberate): a link whose line lies in a section — any
 *   section holding it, an ancestor included (`line` ≤ the link's line <
 *   `end`) — whose heading text is `Contents` or `Table of contents`, in any
 *   case; and a link whose block's text holds `forward`, `forwards`,
 *   `forwarded` or `forwarding` as a whole word (no letter `\p{L}`, digit
 *   `\p{N}` or `_` directly before or after it), in any case — the block says
 *   it forwards.
 * - **The chain** — the current link starts as the stub's link, and no
 *   section is reached yet. Step: when the current link resolves to a
 *   section not yet reached, that section is reached; when it is moreover a
 *   forwarding stub, the current link becomes that stub's link and the step
 *   repeats. The chain ends when the current link resolves to no section, to
 *   a section already reached, or to one that is no stub. So a chain of stubs
 *   is followed to its end, and a cycle of stubs ends at its first revisit.
 * - **The fix** — the last current link's `target` as written when its
 *   resolution is `'external'`; else `relative-link.mjs` from the linking
 *   document's path to its `resolution.path` with its `resolution.fragment`,
 *   so the fix is written from the linking document's folder.
 * - **Finding** — advisory, check `stub-target`, the linking document's path
 *   and the link's line; message `[<text>](<target>) lands on a forwarding
 *   stub (<path> § <heading text>) — fix: link <fix>`, the link as written and
 *   the stub's document and heading. Findings come in reading order:
 *   documents as given, then blocks, then links.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Block} Block
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 * @typedef {import('./types.mjs').Section} Section
 *
 * @typedef {object} TargetSection A section a link lands on.
 * @property {OutlinedDocument} doc The document holding it.
 * @property {Section} section
 */

/**
 * @param {OutlinedDocument[]} docs The working corpus, outlined.
 * @returns {Finding[]}
 */
export default function checkStubTargets(docs) {
	const docsByPath = new Map(docs.map((doc) => [doc.path, doc]));

	return docs.flatMap((doc) =>
		doc.blocks
			.filter((block) => !isForwardingBlock(block))
			.flatMap((block) => block.links)
			.filter((link) => !isInContentsSection(link, doc))
			.flatMap((link) => judgeLink(link, doc.path, docsByPath)),
	);
}

const FORWARD_WORD =
	/(?<![\p{L}\p{N}_])forward(?:s|ed|ing)?(?![\p{L}\p{N}_])/iu;

const CONTENTS_HEADING = /^(?:contents|table of contents)$/iu;

/**
 * @param {Block} block
 * @returns {boolean} Whether the block's text, code spans included, holds a
 *   form of `forward` as a whole word — the block says it forwards.
 */
function isForwardingBlock(block) {
	return FORWARD_WORD.test(block.text);
}

/**
 * @param {BlockLink} link A link of `doc`.
 * @param {OutlinedDocument} doc
 * @returns {boolean} Whether a section holding the link's line, an ancestor
 *   included, is headed `Contents` or `Table of contents`.
 */
function isInContentsSection(link, doc) {
	return doc.sections.some(
		(section) =>
			section.line <= link.line &&
			link.line < section.end &&
			CONTENTS_HEADING.test(section.text),
	);
}

/**
 * @param {BlockLink} link A link that no skip covers.
 * @param {string} docPath The path of the document holding the link.
 * @param {Map<string, OutlinedDocument>} docsByPath The working corpus.
 * @returns {Finding[]} One finding when the link lands on a forwarding stub;
 *   none otherwise.
 */
function judgeLink(link, docPath, docsByPath) {
	const target = findTargetSection(link, docsByPath);
	if (target === null) return [];

	const stubLink = findStubLink(target.doc, target.section);
	if (stubLink === null) return [];

	const lastLink = followChain(stubLink, [], docsByPath);
	return [buildFinding(link, docPath, target, lastLink)];
}

/**
 * @param {BlockLink} link
 * @param {Map<string, OutlinedDocument>} docsByPath The working corpus.
 * @returns {TargetSection | null} The section the link lands on, with its
 *   document; null when it lands on none.
 */
function findTargetSection({ resolution }, docsByPath) {
	if (resolution.status !== 'section') return null;

	// WHY the casts: a `'section'` resolution names a document of the corpus it
	// was resolved against and an index into its sections
	// (outline-documents.mjs), and that corpus is this one.
	const path = /** @type {string} */ (resolution.path);
	const sectionIndex = /** @type {number} */ (resolution.sectionIndex);
	const doc = /** @type {OutlinedDocument} */ (docsByPath.get(path));
	return { doc, section: doc.sections[sectionIndex] };
}

/**
 * @param {BlockLink} currentLink
 * @param {Section[]} reached The sections the chain has reached so far.
 * @param {Map<string, OutlinedDocument>} docsByPath The working corpus.
 * @returns {BlockLink} The chain's last current link: the one resolving to no
 *   section, to a section already reached, or to one that is no stub.
 */
function followChain(currentLink, reached, docsByPath) {
	const target = findTargetSection(currentLink, docsByPath);
	if (target === null || reached.includes(target.section)) return currentLink;

	const stubLink = findStubLink(target.doc, target.section);
	if (stubLink === null) return currentLink;
	return followChain(stubLink, [...reached, target.section], docsByPath);
}

/**
 * @param {BlockLink} link The link landing on the stub.
 * @param {string} docPath The path of the document holding the link.
 * @param {TargetSection} stub The stub it lands on.
 * @param {BlockLink} lastLink The chain's last current link.
 * @returns {Finding}
 */
function buildFinding(link, docPath, stub, lastLink) {
	return {
		path: docPath,
		line: link.line,
		check: 'stub-target',
		severity: 'advisory',
		message: `[${link.text}](${link.target}) lands on a forwarding stub (${stub.doc.path} § ${stub.section.text}) — fix: link ${writeFix(lastLink, docPath)}`,
	};
}

/**
 * @param {BlockLink} lastLink The chain's last current link.
 * @param {string} docPath The path of the linking document.
 * @returns {string} Its target as written when it is external; else its
 *   place, written from the linking document's folder.
 */
function writeFix({ target, resolution }, docPath) {
	if (resolution.status === 'external') return target;

	// WHY the cast: only an external resolution has a null path.
	const path = /** @type {string} */ (resolution.path);
	return relativeLink(docPath, path, resolution.fragment);
}
