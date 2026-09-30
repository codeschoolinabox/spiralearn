/**
 * The Read phase's parse (scripts/DOCS.md § Pre-push hook): the hook's stdin,
 * whole, into push lines, in git's order. Each line has four fields separated
 * by single spaces — local ref, local object, remote ref, remote object — the
 * objects full object names (40 or 64 lowercase hex digits). Empty stdin is no
 * lines; a final line without its newline is still read. Throws, naming the
 * line, on any other shape: the hook fails closed.
 *
 * @typedef {import('./types.mjs').PushLine} PushLine
 */

/**
 * @param {string} _stdin The hook's stdin, whole.
 * @returns {PushLine[]}
 */
export default function parsePushLines(_stdin) {
	throw new Error('parsePushLines: not implemented');
}
