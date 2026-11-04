/**
 * The Render phase (scripts/DOCS.md § Context gauge): the handoff notice for a
 * context size at or past the bound, or `null` below it.
 *
 * @param {number} _contextSize The context size, in tokens.
 * @param {number} _bound The bound, in tokens.
 * @returns {string | null}
 */
export default function renderNotice(_contextSize, _bound) {
	throw new Error('renderNotice: not implemented');
}
