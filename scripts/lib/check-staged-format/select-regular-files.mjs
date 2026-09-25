/**
 * The Select phase (scripts/DOCS.md § Staged-format checker): of the changed
 * paths, the commit paths whose hook-index side is a regular file. Deleted
 * paths, symlinks and submodules leave here and are never read.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @param {ChangedPath[]} changed
 * @returns {ChangedPath[]} The kept paths, in their given order.
 */
export default function selectRegularFiles(changed) {
	return changed.filter(isRegularFileCommitPath);
}

const REGULAR_FILE_MODES = ['100644', '100755'];

/**
 * Only the hook-index side decides: the base side says what the path was, not
 * what the commit records.
 *
 * @param {ChangedPath} changedPath A deleted path has no index side.
 * @returns {boolean}
 */
function isRegularFileCommitPath({ index }) {
	if (index === null) return false;
	return REGULAR_FILE_MODES.includes(index.mode);
}
