/**
 * The Read phase — the other half of the hook-index reading both git-hook
 * checkers share (scripts/DOCS.md § Staged-format checker): one blob from the
 * object store by its object name, never from the working tree. Covered by
 * the integration tests in `scripts/tests/`.
 */

/**
 * @param {string} _objectId
 * @returns {string} The blob's content, decoded as UTF-8.
 * @throws {Error} When git cannot read the object — the caller fails closed.
 */
export default function readBlob(_objectId) {
	throw new Error('readBlob: not implemented');
}
