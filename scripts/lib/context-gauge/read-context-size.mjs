/**
 * The Measure phase (scripts/DOCS.md § Context gauge): the context size the
 * tail's last qualifying line gives, or `null`.
 *
 * @typedef {import('./types.mjs').Tail} Tail
 */

/**
 * @param {Tail} _tail The end of the transcript.
 * @returns {number | null}
 */
export default function readContextSize(_tail) {
	throw new Error('readContextSize: not implemented');
}
