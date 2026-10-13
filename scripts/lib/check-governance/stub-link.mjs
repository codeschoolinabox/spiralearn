/**
 * The one link of a section that is a forwarding stub, or null when the
 * section is not one.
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
