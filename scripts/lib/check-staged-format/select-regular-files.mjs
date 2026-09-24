/**
 * The Select phase (scripts/DOCS.md § Staged-format checker): of the changed
 * paths, the commit paths whose hook-index side is a regular file. Deleted
 * paths, symlinks and submodules leave here and are never read.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @param {ChangedPath[]} _changed
 * @returns {ChangedPath[]} The kept paths, in their given order.
 */
export default function selectRegularFiles(_changed) {
	throw new Error('selectRegularFiles: not implemented');
}
