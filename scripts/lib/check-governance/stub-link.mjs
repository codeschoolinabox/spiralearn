/**
 * The one link of a section that is a forwarding stub, or null when the
 * section is not one (the glossary's **forwarding stub**, scripts/README.md
 * § Governance checker). Pure; the input is not changed.
 *
 * - **No child** — null unless the section's `end` equals its `ownEnd`: a
 *   section with a child section is never a stub.
 * - **Body** — the document's blocks whose first line is after the section's
 *   `line` and before its `end` (the heading's own block is not in it).
 * - **One link** — null unless the body's blocks hold exactly one link
 *   between them, of any resolution status.
 * - **A few other words** — the body blocks' texts joined by one space, the
 *   link's `start`…`end` cut out of its own block's text first (so the link's
 *   text never counts), hold at most four words as `count-words.mjs` counts
 *   them; more, and the result is null. So `Moved to the [x skill](…).` and
 *   a lone link line are stubs, and "See [x](…) for the rules of the y" is
 *   not.
 * - Otherwise the result is that link, as the block holds it.
 *
 * @typedef {import('./types.mjs').OutlinedDocument} OutlinedDocument
 * @typedef {import('./types.mjs').Section} Section
 * @typedef {import('./types.mjs').BlockLink} BlockLink
 */

/**
 * @param {OutlinedDocument} _doc
 * @param {Section} _section One of `_doc`'s sections.
 * @returns {BlockLink | null}
 */
export default function findStubLink(_doc, _section) {
	throw new Error('findStubLink: not implemented');
}
